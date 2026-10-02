import { config } from "dotenv";

config();

import { embeddingService } from "../services/embedding.service.js";

const run = async () => {
  try {
    const embeddings =
      await embeddingService.embedTexts([
        "NOVA is an AI chat workspace.",
        "PDF documents can be processed using retrieval augmented generation.",
      ]);

    console.log("Embedding test passed");
    console.log("Number of embeddings:", embeddings.length);
    console.log(
      "Embedding dimension:",
      embeddings[0]?.length,
    );

    if (embeddings.length !== 2) {
      throw new Error(
        "Expected two embeddings",
      );
    }

    if (embeddings[0]?.length !== 1024) {
      throw new Error(
        `Unexpected embedding dimension: ${embeddings[0]?.length}`,
      );
    }
  } catch (error) {
    console.error(
      "Embedding test failed:",
      error,
    );

    process.exitCode = 1;
  }
};

run();