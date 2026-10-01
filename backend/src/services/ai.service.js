import { Mistral } from "@mistralai/mistralai";
import config from "../config/config.js";
import { tavilyTool } from "./tavily.service.js";

const mistral = new Mistral({
  apiKey: config.MISTRAL_API_KEY,
});

const MODEL = "mistral-medium-latest";

export const generateChatTitle = async (content) => {
  try {
    const text =
      typeof content === "string"
        ? content.trim()
        : "";

    if (!text) {
      throw new Error(
        "Content is required to generate chat title",
      );
    }

    const response =
      await mistral.chat.complete({
        model: MODEL,
        temperature: 0.2,
        maxTokens: 20,
        messages: [
          {
            role: "system",
            content:
              "Generate a short, descriptive title for this chat. Return only the title. Do not use quotes. Keep it under 6 words.",
          },
          {
            role: "user",
            content: text,
          },
        ],
      });

    const title =
      response.choices?.[0]?.message?.content
        ?.trim()
        ?.replace(/^["']|["']$/g, "");

    if (!title) {
      throw new Error(
        "AI returned an empty chat title",
      );
    }

    return title.slice(0, 80);
  } catch (error) {
    console.error(
      "Chat title generation error:",
      error,
    );

    throw error;
  }
};

export const generateAIResponse = async (messages, onEvent) => {
  try {
    const latestMessage =
      messages[messages.length - 1]?.content?.trim() || "";

    if (!latestMessage) {
      throw new Error("Message is required");
    }

    /*
     * The latest message may contain PDF content because the
     * controller injects extracted PDF text into the AI context.
     *
     * Therefore we must NOT use the whole latest message as
     * the Tavily query.
     */

    const pdfMarker = "\n\nAttached PDF:";

    const markerIndex = latestMessage.indexOf(pdfMarker);

    const searchQuery =
      markerIndex !== -1
        ? latestMessage.slice(0, markerIndex).trim()
        : latestMessage;

    if (!searchQuery) {
      throw new Error("Search query is required");
    }

    console.log(
      "TAVILY SEARCH QUERY:",
      JSON.stringify(searchQuery),
    );

    console.log(
      "TAVILY SEARCH QUERY LENGTH:",
      searchQuery.length,
    );

    onEvent({
      type: "status",
      status: "searching",
    });

    const searchResults =
      await tavilyTool.invoke(searchQuery);

    const prompt = `
You are a helpful AI assistant.

Use the attached document content when the user asks about the document.

Internet Results:
${searchResults}

Conversation:
${messages
  .map((msg) => `${msg.role}: ${msg.content || ""}`)
  .join("\n")}
`;

    onEvent({
      type: "status",
      status: "generating",
    });

    const stream = await mistral.chat.stream({
      model: MODEL,
      temperature: 0.7,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    for await (const chunk of stream) {
      const content =
        chunk.data?.choices?.[0]?.delta?.content || "";

      if (content) {
        onEvent({
          type: "chunk",
          content,
        });
      }
    }

    onEvent({
      type: "done",
    });
  } catch (error) {
    console.error("AI service error:", error);
    throw error;
  }
};