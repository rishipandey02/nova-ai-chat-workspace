import { Mistral } from "@mistralai/mistralai";
import config from "../config/config.js";

const visionModel = new Mistral({
  apiKey: config.MISTRAL_API_KEY,
});

export const analyzeImageWithAI = async (
  buffer,
  mimeType,
  prompt,
  onChunk,
) => {
  try {
    const base64Image = buffer.toString("base64");

    const imageURL = `data:${mimeType};base64,${base64Image}`;

    const stream = await visionModel.chat.stream({
      model: "pixtral-12b-2409",

      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt || "Describe this image",
            },
            {
              type: "image_url",
              imageUrl: imageURL,
            },
          ],
        },
      ],
    });

    for await (const chunk of stream) {
      const content =
        chunk.data.choices?.[0]?.delta?.content || "";

      if (content) {
        onChunk(content);
      }
    }
  } catch (error) {
    console.error("Vision service error:", error);
    throw error;
  }
};