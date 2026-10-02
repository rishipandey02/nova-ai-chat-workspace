import "../config/config.js";

import {
  getModelConfig,
  getAllModelConfigs,
} from "./modelRegistry.js";

import { aiRuntime } from "./aiRuntime.js";

console.log("\n=== AI Runtime Routing Test ===\n");

const tasks = [
  "chat",
  "title",
  "embedding",
  "ragGeneration",
];

for (const task of tasks) {
  const config = getModelConfig(task);

  console.log(
    `${task} -> provider=${config.provider}, model=${config.model}`,
  );
}

console.log("\n=== Registry ===\n");

console.log(
  JSON.stringify(
    getAllModelConfigs(),
    null,
    2,
  ),
);

console.log("\n=== Provider Resolution ===\n");

for (const task of tasks) {
  const modelConfig = getModelConfig(task);

  const provider =
    aiRuntime.getProvider(
      modelConfig.provider,
    );

  if (!provider) {
    throw new Error(
      `Provider resolution failed for task: ${task}`,
    );
  }

  console.log(
    `${task} -> ${modelConfig.provider} provider resolved`,
  );
}

console.log("\nAI Runtime routing test passed\n");