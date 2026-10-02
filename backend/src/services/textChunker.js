const DEFAULT_CHUNK_SIZE = 1200;
const DEFAULT_CHUNK_OVERLAP = 200;

export const chunkText = (
  text,
  {
    chunkSize = DEFAULT_CHUNK_SIZE,
    chunkOverlap = DEFAULT_CHUNK_OVERLAP,
  } = {},
) => {
  if (typeof text !== "string") {
    throw new Error("Text must be a string");
  }

  const normalizedText = text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!normalizedText) {
    return [];
  }

  if (chunkOverlap >= chunkSize) {
    throw new Error(
      "Chunk overlap must be smaller than chunk size",
    );
  }

  const chunks = [];

  let start = 0;

  while (start < normalizedText.length) {
    let end = Math.min(
      start + chunkSize,
      normalizedText.length,
    );

    if (end < normalizedText.length) {
      const paragraphBoundary =
        normalizedText.lastIndexOf("\n\n", end);

      const sentenceBoundary =
        normalizedText.lastIndexOf(". ", end);

      const spaceBoundary =
        normalizedText.lastIndexOf(" ", end);

      if (paragraphBoundary > start + chunkSize * 0.6) {
        end = paragraphBoundary;
      } else if (
        sentenceBoundary >
        start + chunkSize * 0.6
      ) {
        end = sentenceBoundary + 1;
      } else if (
        spaceBoundary >
        start + chunkSize * 0.6
      ) {
        end = spaceBoundary;
      }
    }

    const chunk = normalizedText
      .slice(start, end)
      .trim();

    if (chunk) {
      chunks.push(chunk);
    }

    if (end >= normalizedText.length) {
      break;
    }

    start = Math.max(
      end - chunkOverlap,
      start + 1,
    );
  }

  return chunks;
};