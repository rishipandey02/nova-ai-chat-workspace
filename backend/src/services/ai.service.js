import { aiRuntime } from "../ai/aiRuntime.js";
import { tavilyTool } from "./tavily.service.js";
import { retrievalService } from "./retrieval.service.js";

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

    const response = await aiRuntime.generate({
      task: "title",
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

export const generateAIResponse = async (
  messages,
  onEvent,
  options = {},
) => {
  try {
    const {
      documentId = null,
      userId = null,
    } = options;

    const latestMessage =
      messages[messages.length - 1]?.content?.trim() || "";

    if (!latestMessage) {
      throw new Error("Message is required");
    }

    let prompt;
    let task;

    /*
     * --------------------------------------------------
     * PDF RAG
     * --------------------------------------------------
     */
    if (documentId) {
      if (!userId) {
        throw new Error(
          "User ID is required for PDF retrieval",
        );
      }

      onEvent({
        type: "status",
        status: "retrieving",
      });

      const ragContext =
        await retrievalService.buildContext({
          query: latestMessage,
          userId,
          documentId,
          topK: 5,
        });

      if (!ragContext.trim()) {
        throw new Error(
          "No relevant information found in the PDF",
        );
      }

      prompt = `
You are a helpful AI assistant answering questions about a user's PDF document.

Use ONLY the retrieved document context below to answer questions about the PDF.

If the answer cannot be found in the retrieved context, clearly say that the information is not available in the relevant document sections.

Do not invent facts.

Retrieved Document Context:
${ragContext}

Conversation:
${messages
  .map(
    (msg) =>
      `${msg.role}: ${msg.content || ""}`,
  )
  .join("\n")}
`;

      task = "ragGeneration";
    }

    /*
     * --------------------------------------------------
     * NORMAL WEB CHAT
     * --------------------------------------------------
     */
    else {
      onEvent({
        type: "status",
        status: "searching",
      });

      const searchResults =
        await tavilyTool.invoke(
          latestMessage,
        );

      prompt = `
You are a helpful AI assistant.

Use the internet results below when they are relevant.

Internet Results:
${searchResults}

Conversation:
${messages
  .map(
    (msg) =>
      `${msg.role}: ${msg.content || ""}`,
  )
  .join("\n")}
`;

      task = "chat";
    }

    onEvent({
      type: "status",
      status: "generating",
    });

    /*
     * --------------------------------------------------
     * AI RUNTIME
     *
     * task -> modelRegistry
     *      -> provider
     *      -> actual model
     * --------------------------------------------------
     */
    const stream = await aiRuntime.stream({
      task,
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
        chunk.data?.choices?.[0]?.delta?.content ||
        "";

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
    console.error(
      "AI service error:",
      error,
    );

    throw error;
  }
};