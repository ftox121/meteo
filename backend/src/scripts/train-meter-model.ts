import fs from "fs";
import path from "path";
import * as tf from "@tensorflow/tfjs";
import {
  BLANK_CLASS,
  MODEL_IMAGE_HEIGHT,
  MODEL_IMAGE_WIDTH,
  imageToTensor,
  normalizeReadingLabel,
  saveMeterModel,
} from "../modules/meter-model/meter-model.core";

type DatasetItem = {
  imagePath: string;
  value: string;
};

type Args = {
  manifest: string;
  output: string;
  epochs: number;
  batchSize: number;
  maxDigits: number;
};

function parseArgs(): Args {
  const args = process.argv.slice(2);
  const get = (name: string, fallback?: string) => {
    const index = args.indexOf(name);
    if (index === -1) return fallback;
    return args[index + 1];
  };

  const manifest = get("--manifest");
  if (!manifest) {
    throw new Error("Missing --manifest <dataset.json|dataset.jsonl>");
  }

  return {
    manifest,
    output: get("--output", path.join(process.cwd(), "models", "meter-reading-model"))!,
    epochs: Number(get("--epochs", "25")),
    batchSize: Number(get("--batch-size", "16")),
    maxDigits: Number(get("--max-digits", "8")),
  };
}

function readManifest(manifestPath: string): DatasetItem[] {
  const raw = fs.readFileSync(manifestPath, "utf8").trim();
  const baseDir = path.dirname(manifestPath);
  const parsed = manifestPath.endsWith(".jsonl")
    ? raw.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line) as DatasetItem)
    : (JSON.parse(raw) as DatasetItem[] | { items: DatasetItem[] });

  const items = Array.isArray(parsed) ? parsed : parsed.items;
  if (!items.length) {
    throw new Error("Dataset manifest is empty");
  }

  return items.map((item) => ({
    ...item,
    imagePath: path.isAbsolute(item.imagePath) ? item.imagePath : path.resolve(baseDir, item.imagePath),
  }));
}

function buildModel(maxDigits: number): tf.LayersModel {
  const input = tf.input({ shape: [MODEL_IMAGE_HEIGHT, MODEL_IMAGE_WIDTH, 1] });

  let x: tf.SymbolicTensor = tf.layers
    .conv2d({ filters: 16, kernelSize: 3, activation: "relu", padding: "same" })
    .apply(input) as tf.SymbolicTensor;
  x = tf.layers.maxPooling2d({ poolSize: [2, 2] }).apply(x) as tf.SymbolicTensor;
  x = tf.layers.conv2d({ filters: 32, kernelSize: 3, activation: "relu", padding: "same" }).apply(x) as tf.SymbolicTensor;
  x = tf.layers.maxPooling2d({ poolSize: [2, 2] }).apply(x) as tf.SymbolicTensor;
  x = tf.layers.conv2d({ filters: 64, kernelSize: 3, activation: "relu", padding: "same" }).apply(x) as tf.SymbolicTensor;
  x = tf.layers.maxPooling2d({ poolSize: [2, 2] }).apply(x) as tf.SymbolicTensor;
  x = tf.layers.flatten().apply(x) as tf.SymbolicTensor;
  x = tf.layers.dropout({ rate: 0.25 }).apply(x) as tf.SymbolicTensor;
  x = tf.layers.dense({ units: 256, activation: "relu" }).apply(x) as tf.SymbolicTensor;

  const outputs = Array.from({ length: maxDigits }, (_, index) =>
    tf.layers
      .dense({ units: BLANK_CLASS + 1, activation: "softmax", name: `digit_${index}` })
      .apply(x) as tf.SymbolicTensor
  );

  const model = tf.model({ inputs: input, outputs });
  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: outputs.reduce<Record<string, string>>((losses, output) => {
      losses[output.name.split("/")[0]] = "categoricalCrossentropy";
      return losses;
    }, {}),
    metrics: ["accuracy"],
  });

  return model;
}

async function loadDataset(items: DatasetItem[], maxDigits: number) {
  const xs: tf.Tensor4D[] = [];
  const labels: number[][] = [];

  for (const item of items) {
    if (!fs.existsSync(item.imagePath)) {
      throw new Error(`Image not found: ${item.imagePath}`);
    }

    xs.push(await imageToTensor(item.imagePath));
    labels.push(normalizeReadingLabel(item.value, maxDigits));
  }

  const x = tf.concat(xs, 0);
  xs.forEach((tensor) => tensor.dispose());

  const y = Array.from({ length: maxDigits }, (_, digitIndex) =>
    tf.oneHot(tf.tensor1d(labels.map((label) => label[digitIndex]), "int32"), BLANK_CLASS + 1)
  );

  return { x, y };
}

async function main() {
  const args = parseArgs();
  const items = readManifest(args.manifest);
  const model = buildModel(args.maxDigits);
  const { x, y } = await loadDataset(items, args.maxDigits);

  console.log(`Training meter model on ${items.length} images (${MODEL_IMAGE_WIDTH}x${MODEL_IMAGE_HEIGHT}), epochs=${args.epochs}`);
  await model.fit(x, y, {
    epochs: args.epochs,
    batchSize: args.batchSize,
    shuffle: true,
    validationSplit: items.length >= 10 ? 0.2 : 0,
  });

  await saveMeterModel(model, args.output);
  x.dispose();
  y.forEach((tensor) => tensor.dispose());
  model.dispose();

  console.log(`Saved meter model to ${args.output}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
