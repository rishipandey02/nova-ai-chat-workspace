import { useDispatch, useSelector } from "react-redux";
import {
  appendMessage,
  replaceLastMessage,
  updateMessage,
  setCurrentChat,
  setChats,
  updateChat,
  setGenerating,
  setGenerationStatus,
} from "../features/chats/state/chat.slice";
import { saveMessage, getChats } from "../services/chat.api";
import { askAIStream } from "../services/ai.api";
import { askVisionAIStream } from "../services/media.api";
import { uploadPDF } from "../services/pdf.api";
import { useRef } from "react";

export const useChat = () => {
  const dispatch = useDispatch();
  const currentChat = useSelector((state) => state.chat.currentChat);

  async function refreshChats(chatId) {
    try {
      const chats = await getChats();

      dispatch(setChats(chats));

      const updatedCurrentChat = chats.find((chat) => chat._id === chatId);

      if (updatedCurrentChat) {
        dispatch(setCurrentChat(updatedCurrentChat));
      }
    } catch (error) {
      console.error("Failed to refresh chats:", error);
    }
  }

  const abortControllerRef = useRef(null);

  async function handleSendMessage({ chatId, content }) {
    const userMessage = {
      role: "user",
      content,
    };

    dispatch(appendMessage(userMessage));

    await saveMessage({
      chatId,
      role: "user",
      content,
    });
  }

  async function handleGetAIResponse({ chatId, content }) {
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      dispatch(appendMessage({ role: "user", content }));

      const updatedChat = await saveMessage({
        chatId,
        role: "user",
        content,
      });

      dispatch(setCurrentChat(updatedChat));
      dispatch(updateChat(updatedChat));

      dispatch(
        appendMessage({
          role: "assistant",
          content: "",
        }),
      );

      dispatch(setGenerating(true));
      dispatch(setGenerationStatus("searching"));

      let finalContent = "";

      await askAIStream({
        chatId,
        message: content,
        signal: controller.signal,

        onEvent: (event) => {
          if (event.type === "status") {
            dispatch(setGenerationStatus(event.status));
            return;
          }

          if (event.type === "chunk") {
            finalContent += event.content;

            dispatch(
              replaceLastMessage({
                role: "assistant",
                content: finalContent,
              }),
            );

            return;
          }

          if (event.type === "done") {
            dispatch(setGenerating(false));
            dispatch(setGenerationStatus(null));
            return;
          }

          if (event.type === "error") {
            dispatch(
              replaceLastMessage({
                role: "assistant",
                content:
                  event.message ||
                  "Something went wrong while generating the response.",
              }),
            );

            dispatch(setGenerating(false));
            dispatch(setGenerationStatus(null));
          }
        },
      });
      setTimeout(() => {
        refreshChats(chatId);
      }, 1500);
    } catch (error) {
      if (error.name === "AbortError") {
        dispatch(
          replaceLastMessage({
            role: "assistant",
            content: "Generation stopped.",
          }),
        );
      } else {
        console.error("handleGetAIResponse failed:", error);

        dispatch(
          replaceLastMessage({
            role: "assistant",
            content:
              error.status === 429
                ? "AI is temporarily unavailable because the AI provider is rate limited. Please try again later."
                : "Something went wrong while generating the response. Please try again.",
          }),
        );
      }

      dispatch(setGenerating(false));
      dispatch(setGenerationStatus(null));
    } finally {
      abortControllerRef.current = null;
    }
  }

  async function handleImageAIResponse({ chatId, image, prompt }) {
    const controller = new AbortController();
    abortControllerRef.current = controller;

    let temporaryImageUrl = null;
    let userMessageSaved = false;
    let finalContent = "";

    try {
      if (!chatId) {
        throw new Error("Chat ID is required");
      }

      if (!image) {
        throw new Error("Image is required");
      }

      const userContent = prompt?.trim() || "Please analyze this image.";

      const userMessageIndex = currentChat?.messages?.length || 0;

      temporaryImageUrl = URL.createObjectURL(image);

      // User message
      dispatch(
        appendMessage({
          role: "user",
          content: userContent,
          image: temporaryImageUrl,
        }),
      );

      // Assistant placeholder
      dispatch(
        appendMessage({
          role: "assistant",
          content: "",
        }),
      );

      dispatch(setGenerating(true));
      dispatch(setGenerationStatus("uploading-image"));

      await askVisionAIStream({
        image,
        prompt: userContent,
        signal: controller.signal,

        onAttachment: async (attachment) => {
          try {
            /*
             * Replace temporary browser URL with permanent
             * Cloudinary URL in Redux.
             */
            dispatch(
              updateMessage({
                messageIndex: userMessageIndex,
                updates: {
                  image: attachment.url,
                  attachment,
                },
              }),
            );

            dispatch(setGenerationStatus("generating"));

            /*
             * IMPORTANT:
             * Persist image immediately.
             * AI generation does not control whether the
             * user's uploaded image is saved.
             */
            if (!userMessageSaved) {
              const updatedChat = await saveMessage({
                chatId,
                role: "user",
                content: userContent,
                attachment,
              });

              userMessageSaved = true;

              dispatch(setCurrentChat(updatedChat));
              dispatch(updateChat(updatedChat));
            }
          } catch (error) {
            console.error("Failed to save image message:", error);

            throw error;
          }
        },

        onChunk: (chunk) => {
          finalContent += chunk;

          dispatch(
            replaceLastMessage({
              role: "assistant",
              content: finalContent,
            }),
          );
        },

        onDone: () => {
          dispatch(setGenerating(false));
          dispatch(setGenerationStatus(null));
        },

        onError: (message) => {
          throw new Error(message);
        },
      });

      /*
       * Save assistant response only when AI actually
       * produced content.
       */
      if (finalContent.trim()) {
        const updatedChat = await saveMessage({
          chatId,
          role: "assistant",
          content: finalContent,
        });

        dispatch(setCurrentChat(updatedChat));
        dispatch(updateChat(updatedChat));
      }
    } catch (error) {
      if (error.name === "AbortError") {
        dispatch(
          replaceLastMessage({
            role: "assistant",
            content: "Generation stopped.",
          }),
        );
      } else {
        console.error("handleImageAIResponse failed:", error);

        dispatch(
          replaceLastMessage({
            role: "assistant",
            content:
              error.message ||
              "Something went wrong while analyzing the image.",
          }),
        );
      }

      dispatch(setGenerating(false));
      dispatch(setGenerationStatus(null));
    } finally {
      if (temporaryImageUrl) {
        URL.revokeObjectURL(temporaryImageUrl);
      }

      abortControllerRef.current = null;
    }
  }

  async function handlePDFResponse({ chatId, file, prompt }) {
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      if (!chatId) {
        throw new Error("Chat ID is required");
      }

      if (!file) {
        throw new Error("PDF file is required");
      }

      dispatch(setGenerating(true));
      dispatch(setGenerationStatus("reading-pdf"));

      // Step 1: Extract PDF text
      const pdfData = await uploadPDF(file);
      const extractedText = pdfData?.text?.trim() || "";

      if (extractedText.length < 20) {
        throw new Error(
          "This PDF does not contain enough readable text. It may be scanned or image-based.",
        );
      }

      if (controller.signal.aborted) {
        throw new DOMException("Generation stopped", "AbortError");
      }

      const userContent =
        prompt?.trim() || `Please analyze the attached PDF: ${file.name}`;

      // Step 2: Persist user message + extracted PDF
      const updatedChat = await saveMessage({
        chatId,
        role: "user",
        content: userContent,
        attachment: {
          type: "pdf",
          name: file.name,
          mimeType: file.type || "application/pdf",
          extractedText: pdfData.text,
          documentId: pdfData.documentId,
        },
      });

      dispatch(setCurrentChat(updatedChat));
      dispatch(updateChat(updatedChat));

      // Step 3: Add temporary assistant message
      dispatch(
        appendMessage({
          role: "assistant",
          content: "",
        }),
      );

      dispatch(setGenerationStatus("generating"));

      let finalContent = "";

      // Step 4: Stream AI response
      await askAIStream({
        chatId,
        message: userContent,
        documentId: pdfData.documentId,
        signal: controller.signal,
        onEvent: (event) => {
          if (event.type === "status") {
            dispatch(setGenerationStatus(event.status));
            return;
          }

          if (event.type === "chunk") {
            finalContent += event.content;

            dispatch(
              replaceLastMessage({
                role: "assistant",
                content: finalContent,
              }),
            );

            return;
          }

          if (event.type === "done") {
            dispatch(setGenerating(false));
            dispatch(setGenerationStatus(null));
            return;
          }

          if (event.type === "error") {
            dispatch(
              replaceLastMessage({
                role: "assistant",
                content:
                  event.message ||
                  "Something went wrong while analyzing the PDF.",
              }),
            );

            dispatch(setGenerating(false));
            dispatch(setGenerationStatus(null));
          }
        },
      });
    } catch (error) {
      if (error.name === "AbortError") {
        dispatch(
          replaceLastMessage({
            role: "assistant",
            content: "Generation stopped.",
          }),
        );
      } else {
        console.error("handlePDFResponse failed:", error);

        dispatch(
          replaceLastMessage({
            role: "assistant",
            content:
              error.message || "Something went wrong while processing the PDF.",
          }),
        );
      }

      dispatch(setGenerating(false));
      dispatch(setGenerationStatus(null));
    } finally {
      abortControllerRef.current = null;
    }
  }

  async function stopGenerating() {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    dispatch(setGenerating(false));
    dispatch(setGenerationStatus(null));
  }

  return {
    handleSendMessage,
    handleGetAIResponse,
    handleImageAIResponse,
    handlePDFResponse,
    stopGenerating,
  };
};
