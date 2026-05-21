import fs from "fs";
import path from "path";
import sharp from "sharp";
import * as tf from "@tensorflow/tfjs";

export const MODEL_IMAGE_WIDTH = 224;
export const MODEL_IMAGE_HEIGHT = 64;
export const BLANK_CLASS = 10;

function toSingleArrayBuffer(weightData: tf.io.WeightData): ArrayBuffer {
  if (weightData instanceof ArrayBuffer) {
    return weightData;
  }

  const totalBytes = weightData.reduce((sum, buffer) => sum + buffer.byteLength, 0);
  const merged = new Uint8Array(totalBytes);
  let offset = 0;

  for (const buffer of weightData) {
    merged.set(new Uint8Array(buffer), offset);
    offset += buffer.byteLength;
  }

  return merged.buffer;
}

export function normalizeReadingLabel(value: string, maxDigits: number): number[] {
  const digits = value.replace(/[^0-9]/g, "").slice(0, maxDigits);
  return Array.from({ length: maxDigits }, (_, index) => {
    const digit = digits[index];
    return digit === undefined ? BLANK_CLASS : Number(digit);
  });
}

export function decodePrediction(classes: number[]): string | null {
  const value = classes
    .filter((classIndex) => classIndex >= 0 && classIndex <= 9)
    .join("")
    .replace(/^0+(?=\d)/, "");

  return value || null;
}

export async function imageToTensor(imagePath: string): Promise<tf.Tensor4D> {
  const { data } = await sharp(imagePath)
    .rotate()
    .resize(MODEL_IMAGE_WIDTH, MODEL_IMAGE_HEIGHT, {
      fit: "contain",
      background: { r: 255, g: 255, b: 255 },
    })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const values = new Float32Array(data.length);
  for (let index = 0; index < data.length; index += 1) {
    values[index] = data[index] / 255;
  }

  return tf.tensor4d(values, [1, MODEL_IMAGE_HEIGHT, MODEL_IMAGE_WIDTH, 1]);
}

export async function saveMeterModel(model: tf.LayersModel, modelPath: string): Promise<void> {
  fs.mkdirSync(modelPath, { recursive: true });

  await model.save(
    tf.io.withSaveHandler(async (artifacts) => {
      if (!artifacts.weightData || !artifacts.weightSpecs) {
        throw new Error("Model artifacts do not contain weights");
      }

      const weightData = toSingleArrayBuffer(artifacts.weightData);

      fs.writeFileSync(path.join(modelPath, "weights.bin"), Buffer.from(weightData));
      fs.writeFileSync(
        path.join(modelPath, "model.json"),
        JSON.stringify(
          {
            modelTopology: artifacts.modelTopology,
            weightSpecs: artifacts.weightSpecs,
            format: artifacts.format,
            generatedBy: artifacts.generatedBy,
            convertedBy: artifacts.convertedBy,
          },
          null,
          2
        )
      );

      return {
        modelArtifactsInfo: {
          dateSaved: new Date(),
          modelTopologyType: "JSON",
          modelTopologyBytes: JSON.stringify(artifacts.modelTopology).length,
          weightDataBytes: weightData.byteLength,
        },
      };
    })
  );
}

export async function loadMeterModel(modelPath: string): Promise<tf.LayersModel | null> {
  const modelJsonPath = path.join(modelPath, "model.json");
  const weightsPath = path.join(modelPath, "weights.bin");

  if (!fs.existsSync(modelJsonPath) || !fs.existsSync(weightsPath)) {
    return null;
  }

  const manifest = JSON.parse(fs.readFileSync(modelJsonPath, "utf8")) as {
    modelTopology: tf.io.ModelJSON["modelTopology"];
    weightSpecs: tf.io.WeightsManifestEntry[];
  };
  const weights = fs.readFileSync(weightsPath);

  return tf.loadLayersModel(
    tf.io.fromMemory({
      modelTopology: manifest.modelTopology,
      weightSpecs: manifest.weightSpecs,
      weightData: weights.buffer.slice(weights.byteOffset, weights.byteOffset + weights.byteLength),
    })
  );
}
