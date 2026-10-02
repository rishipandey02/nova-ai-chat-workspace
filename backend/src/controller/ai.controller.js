import chatModel from "../models/chat.model.js";

import {
  generateAIResponse,
} from "../services/ai.service.js";

export const askAI = async (req, res) => {
  try {
    const {
      chatId,
      documentId,
    } = req.body;

    if (!chatId) {
      return res.status(400).json({
        message: "chatId is required",
      });
    }

    const chat =
      await chatModel.findOne({
        _id: chatId,
        user: req.user._id,
      });

    if (!chat) {
      return res.status(404).json({
        message: "Chat not found",
      });
    }

    const formattedMessages =
      chat.messages.map((msg) => ({
        role: msg.role,
        content: msg.content || "",
      }));

    res.setHeader(
      "Content-Type",
      "application/x-ndjson; charset=utf-8",
    );

    res.setHeader(
      "Cache-Control",
      "no-cache, no-transform",
    );

    res.setHeader(
      "X-Content-Type-Options",
      "nosniff",
    );

    let fullResponse = "";

    try {
      await generateAIResponse(
        formattedMessages,
        (event) => {
          if (event.type === "chunk") {
            fullResponse += event.content;
          }

          res.write(
            JSON.stringify(event) + "\n",
          );
        },
        {
          documentId: documentId || null,
          userId: req.user._id.toString(),
        },
      );
    } catch (error) {
      console.error(
        "AI generation failed:",
        error,
      );

      const isRateLimit =
        error?.statusCode === 429 ||
        error?.status === 429 ||
        error?.response?.status === 429 ||
        error?.message
          ?.toLowerCase()
          .includes("rate limit");

      const errorEvent = {
        type: "error",
        code: isRateLimit
          ? "AI_RATE_LIMITED"
          : "AI_GENERATION_FAILED",
        message: isRateLimit
          ? "AI service is temporarily rate limited. Please try again later."
          : "Failed to generate AI response.",
      };

      res.write(
        JSON.stringify(errorEvent) + "\n",
      );
    }

    if (fullResponse) {
      chat.messages.push({
        role: "assistant",
        content: fullResponse,
      });

      await chat.save();
    }

    res.end();
  } catch (error) {
    console.error(
      "AI controller error:",
      error,
    );

    if (!res.headersSent) {
      return res.status(500).json({
        message:
          "Failed to process AI request.",
        code: "AI_REQUEST_FAILED",
      });
    }

    res.end();
  }
};