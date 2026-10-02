import { aiRuntime } from "../ai/aiRuntime.js";

export class EmbeddingService {
  async embedTexts(texts) {
    if (!Array.isArray(texts) || texts.length === 0) {
      throw new Error("At least one text is required");
    }

    const cleanedTexts = texts
      .map((text) =>
        typeof text === "string"
          ? text.trim()
          : "",
      )
      .filter(Boolean);

    if (cleanedTexts.length === 0) {
      throw new Error("No valid text provided");
    }

    const response = await aiRuntime.embed({
      task: "embedding",
      inputs: cleanedTexts,
    });

    return response.data
      .sort((a, b) => a.index - b.index)
      .map((item) => item.embedding);
  }

  async embedText(text) {
    const [embedding] = await this.embedTexts([text]);

    return embedding;
  }
}

export const embeddingService =
  new EmbeddingService();