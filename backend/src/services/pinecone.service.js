import { Pinecone } from "@pinecone-database/pinecone";
import config from "../config/config.js";

const pinecone = new Pinecone({
  apiKey: config.PINECONE_API_KEY,
});

const index = pinecone.index(
  config.PINECONE_INDEX_NAME,
);

export class PineconeService {
  async upsertChunks({
    documentId,
    userId,
    chunks,
    embeddings,
  }) {
    if (!documentId) {
      throw new Error("Document ID is required");
    }

    if (!userId) {
      throw new Error("User ID is required");
    }

    if (!Array.isArray(chunks) || chunks.length === 0) {
      throw new Error("Chunks are required");
    }

    if (
      !Array.isArray(embeddings) ||
      embeddings.length !== chunks.length
    ) {
      throw new Error(
        "Chunks and embeddings must have the same length",
      );
    }

    const vectors = chunks.map((text, chunkIndex) => ({
      id: `${documentId}:chunk:${chunkIndex}`,

      values: embeddings[chunkIndex],

      metadata: {
        documentId,
        userId,
        chunkIndex,
        text,
        sourceType: "pdf",
      },
    }));

   await index.upsert({
  records: vectors,
});

    return {
      documentId,
      count: vectors.length,
    };
  }

  async query({
    embedding,
    userId,
    documentId,
    topK = 5,
  }) {
    if (
      !Array.isArray(embedding) ||
      embedding.length === 0
    ) {
      throw new Error("Query embedding is required");
    }

    if (!userId) {
      throw new Error("User ID is required");
    }

    const filter = {
      userId: {
        $eq: userId,
      },
    };

    if (documentId) {
      filter.documentId = {
        $eq: documentId,
      };
    }

    const result = await index.query({
      vector: embedding,
      topK,
      includeMetadata: true,
      filter,
    });

    return result.matches || [];
  }

 async deleteByIds(ids) {
  if (!Array.isArray(ids) || ids.length === 0) {
    return {
      deleted: 0,
    };
  }

  await index.deleteMany({
    ids,
  });

  return {
    deleted: ids.length,
  };
}
}

export const pineconeService =
  new PineconeService();