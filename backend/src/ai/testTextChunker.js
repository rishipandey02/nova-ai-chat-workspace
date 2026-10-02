import {
  chunkText,
} from "../services/textChunker.js";

const testText = `
NOVA is an AI chat workspace.

It supports persistent conversations and real-time AI response streaming.

Users can upload PDF documents and ask questions about their contents.

The PDF pipeline extracts text, creates semantic chunks, generates embeddings, and stores vectors for retrieval.

The retrieval layer finds relevant document chunks before sending context to the generation model.
`;

const chunks = chunkText(testText, {
  chunkSize: 180,
  chunkOverlap: 40,
});

console.log("Chunk count:", chunks.length);

chunks.forEach((chunk, index) => {
  console.log(
    `\n--- Chunk ${index + 1} ---`,
  );
  console.log(chunk);
});

if (chunks.length < 2) {
  throw new Error(
    "Expected multiple chunks",
  );
}

console.log(
  "\nText chunker test passed",
);