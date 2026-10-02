import { embeddingService } from "./embedding.service.js";
import { pineconeService } from "./pinecone.service.js";

export class RetrievalService {
  async retrieve({
    query,
    userId,
    documentId,
    topK = 5,
  }) {
    if (!query?.trim()) {
      throw new Error("Retrieval query is required");
    }

    if (!userId) {
      throw new Error("User ID is required");
    }

    if (!documentId) {
      throw new Error("Document ID is required");
    }

    const queryEmbedding =
      await embeddingService.embedText(
        query.trim(),
      );

    const matches =
      await pineconeService.query({
        embedding: queryEmbedding,
        userId,
        documentId,
        topK,
      });

    return matches
      .filter(
        (match) =>
          typeof match.metadata?.text === "string",
      )
      .map((match) => ({
        score: match.score,
        text: match.metadata.text,
        chunkIndex: match.metadata.chunkIndex,
        documentId: match.metadata.documentId,
      }));
  }

  async buildContext({
    query,
    userId,
    documentId,
    topK = 5,
  }) {
    const results = await this.retrieve({
      query,
      userId,
      documentId,
      topK,
    });

    return results
      .map(
        (result, index) =>
          `[Source ${index + 1}]\n${result.text}`,
      )
      .join("\n\n");
  }
}

export const retrievalService =
  new RetrievalService();