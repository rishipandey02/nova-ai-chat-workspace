import { chunkText } from "./textChunker.js";

import { embeddingService } from "./embedding.service.js";

import { pineconeService } from "./pinecone.service.js";

export class DocumentIndexingService {
  async indexPDF({
    documentId,
    userId,
    text,
  }) {
    if (!documentId) {
      throw new Error("Document ID is required");
    }

    if (!userId) {
      throw new Error("User ID is required");
    }

    if (!text?.trim()) {
      throw new Error("Document text is required");
    }

    const chunks = chunkText(text);

    if (chunks.length === 0) {
      throw new Error(
        "No chunks generated from document",
      );
    }

    console.log(
      `Generated ${chunks.length} chunks for document ${documentId}`,
    );

    const embeddings =
      await embeddingService.embedTexts(chunks);

    const result =
      await pineconeService.upsertChunks({
        documentId,
        userId,
        chunks,
        embeddings,
      });

    return {
      ...result,
      chunks,
    };
  }
}

export const documentIndexingService =
  new DocumentIndexingService();