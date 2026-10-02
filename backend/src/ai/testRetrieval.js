import { config as loadEnv } from "dotenv";

loadEnv();

import {
  documentIndexingService,
} from "../services/documentIndexing.service.js";

import {
  retrievalService,
} from "../services/retrieval.service.js";

import {
  pineconeService,
} from "../services/pinecone.service.js";

const documentId = `nova-retrieval-test-${Date.now()}`;

const userId = "nova-retrieval-test-user";

const documentText = `
NOVA is an AI chat workspace.

NOVA supports real-time AI response streaming.

Users can upload PDF documents and ask questions about their contents.

PDF documents are processed by extracting their text and splitting the text into semantic chunks.

Each chunk is converted into a 1024-dimensional embedding using the Mistral embedding model.

The generated vectors are stored in Pinecone.

When a user asks a question about the PDF, the question is converted into an embedding and Pinecone performs semantic similarity search.

The most relevant document chunks are then provided to the generation model as context.

This architecture is called Retrieval Augmented Generation, or RAG.
`;

const run = async () => {
  try {
    console.log("Indexing test document...");

    const indexingResult =
      await documentIndexingService.indexPDF({
        documentId,
        userId,
        text: documentText,
      });

    console.log(
      "Indexed chunks:",
      indexingResult.count,
    );

    const query =
      "Where are the document vectors stored?";

    console.log("\nRetrieving context...");
    console.log("Query:", query);

    const results =
      await retrievalService.retrieve({
        query,
        userId,
        documentId,
        topK: 3,
      });

    console.log(
      "\nRetrieved results:",
    );

    results.forEach((result, index) => {
      console.log(
        `\n--- Result ${index + 1} ---`,
      );

      console.log(
        "Score:",
        result.score,
      );

      console.log(
        "Chunk:",
        result.chunkIndex,
      );

      console.log(
        "Text:",
        result.text,
      );
    });

    if (results.length === 0) {
      throw new Error(
        "Expected retrieval results",
      );
    }

    const context =
      await retrievalService.buildContext({
        query,
        userId,
        documentId,
        topK: 3,
      });

    console.log(
      "\nGenerated RAG context:",
    );

    console.log(context);

    if (!context.trim()) {
      throw new Error(
        "RAG context should not be empty",
      );
    }

    console.log(
      "\nRetrieval service test passed",
    );

    /*
     * Cleanup test vectors.
     *
     * We intentionally use the deterministic
     * chunk IDs created during indexing.
     */
    const ids = Array.from(
      { length: indexingResult.count },
      (_, index) =>
        `${documentId}:chunk:${index}`,
    );

    await pineconeService.deleteByIds(ids);

    console.log(
      "Test vectors cleaned up",
    );
  } catch (error) {
    console.error(
      "\nRetrieval test failed:",
      error,
    );

    process.exitCode = 1;
  }
};

run();