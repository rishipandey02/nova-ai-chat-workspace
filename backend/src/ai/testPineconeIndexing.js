import { config as loadEnv } from "dotenv";

loadEnv();

import {
  documentIndexingService,
} from "../services/documentIndexing.service.js";

import {
  embeddingService,
} from "../services/embedding.service.js";

import {
  pineconeService,
} from "../services/pinecone.service.js";

const documentId =
  `nova-test-${Date.now()}`;

const userId =
  "nova-test-user";

const text = `
NOVA is an AI chat workspace.

It supports real-time AI response streaming.

Users can upload PDF documents.

The PDF pipeline extracts document text and converts it into semantic chunks.

Each chunk is transformed into a vector embedding.

The vectors are stored in Pinecone for semantic retrieval.

When a user asks a question, the system retrieves relevant chunks and provides them to the generation model as context.

This architecture enables retrieval augmented generation for document question answering.
`;

const run = async () => {
  try {
    const result =
      await documentIndexingService.indexPDF({
        documentId,
        userId,
        text,
      });

    console.log(
      "Document indexing passed",
    );

    console.log(
      "Document ID:",
      result.documentId,
    );

    console.log(
      "Chunk count:",
      result.count,
    );

    const query =
      "Where are document vectors stored?";

    const queryEmbedding =
      await embeddingService.embedText(
        query,
      );

    const matches =
      await pineconeService.query({
        embedding: queryEmbedding,
        userId,
        documentId,
        topK: 3,
      });

    console.log(
      "\nRetrieval results:",
    );

    matches.forEach(
      (match, index) => {
        console.log(
          `\n--- Match ${index + 1} ---`,
        );

        console.log(
          "Score:",
          match.score,
        );

        console.log(
          "Text:",
          match.metadata?.text,
        );
      },
    );

    if (matches.length === 0) {
      throw new Error(
        "Expected Pinecone retrieval results",
      );
    }

    console.log(
      "\nPinecone indexing + retrieval test passed",
    );

  
  } catch (error) {
    console.error(
      "\nPinecone test failed:",
      error,
    );

    process.exitCode = 1;
  }
};

run();