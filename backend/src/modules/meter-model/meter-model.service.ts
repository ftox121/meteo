import fs from "fs";
import path from "path";
import * as tf from "@tensorflow/tfjs";
import { env } from "../../config/env";
import { decodePrediction, imageToTensor, loadMeterModel } from "./meter-model.core";

let modelPromise: Promise<tf.LayersModel | null> | null = null;

function configuredModelPath(): string {
  return env.meterModelPath || path.join(process.cwd(), "models", "meter-reading-model");
}

async function getModel(): Promise<tf.LayersModel | null> {
  if (!modelPromise) {
    modelPromise = loadMeterModel(configuredModelPath());
  }
  return modelPromise;
}

export async function recognizeMeterValue(imagePath: string): Promise<{ rawModelOutput: string; recognizedValue: string | null }> {
  if (!fs.existsSync(imagePath)) {
    throw new Error("Image file not found");
  }

  if (env.meterModelMockEnabled) {
    return { rawModelOutput: "MOCK_METER_MODEL: 12345", recognizedValue: "12345" };
  }

  const model = await getModel();
  if (!model) {
    throw new Error(
      `Meter model is not trained or configured. Expected model.json and weights.bin in ${configuredModelPath()}. ` +
        "Train it with `npm run train:meter-model -- --manifest <dataset.json> --output <model-dir>`."
    );
  }

  const tensor = await imageToTensor(imagePath);
  try {
    const prediction = model.predict(tensor) as tf.Tensor | tf.Tensor[];
    const outputs = Array.isArray(prediction) ? prediction : [prediction];
    const classes: number[] = [];

    for (const output of outputs) {
      const classIndex = (await output.argMax(-1).data())[0];
      classes.push(classIndex);
      output.dispose();
    }

    const recognizedValue = decodePrediction(classes);
    return {
      rawModelOutput: `METER_MODEL_CLASSES: ${classes.join(",")}`,
      recognizedValue,
    };
  } finally {
    tensor.dispose();
  }
}
