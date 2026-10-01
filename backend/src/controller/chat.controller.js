import chatModel from "../models/chat.model.js";
import { generateChatTitle } from "../services/ai.service.js";


export const createChat = async (req, res) => {
  try {
    const chat = await chatModel.create({
      user: req.user._id,
      title: "New Chat",
      messages: [],
    });

    return res.status(201).json(chat);
  } catch (error) {
    console.error("Create chat error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const getChats = async (req, res) => {
  try {
    const chats = await chatModel
      .find({ user: req.user._id })
      .sort({ updatedAt: -1 });

    return res.json(chats);
  } catch (error) {
    console.error("Get chats error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const getSingleChat = async (req, res) => {
  try {
    const chat = await chatModel.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!chat) {
      return res.status(404).json({
        message: "Chat not found",
      });
    }

    return res.json(chat);
  } catch (error) {
    console.error("Get single chat error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};
export const saveMessage = async (req, res) => {
  try {
    const {
      chatId,
      role,
      content,
      attachment,
    } = req.body;

    if (!chatId) {
      return res.status(400).json({
        message: "chatId is required",
      });
    }

    if (!["user", "assistant"].includes(role)) {
      return res.status(400).json({
        message: "Invalid message role",
      });
    }

    const hasContent =
      typeof content === "string" &&
      content.trim().length > 0;

    const hasAttachment =
      attachment &&
      typeof attachment === "object";

    if (!hasContent && !hasAttachment) {
      return res.status(400).json({
        message:
          "Message content or attachment is required",
      });
    }

    const chat = await chatModel.findOne({
      _id: chatId,
      user: req.user._id,
    });

    if (!chat) {
      return res.status(404).json({
        message: "Chat not found",
      });
    }

    const message = {
      role,
      content: hasContent ? content.trim() : "",
    };

    if (hasAttachment) {
      message.attachment = attachment;
    }

    chat.messages.push(message);

    const isFirstUserMessage =
      chat.messages.length === 1 &&
      role === "user";

    // Save message immediately.
    await chat.save();

    /*
     * Generate the title in the background.
     * Message persistence does not depend on AI availability.
     */
    if (isFirstUserMessage && hasContent) {
      generateChatTitle(content)
        .then(async (title) => {
          await chatModel.updateOne(
            {
              _id: chat._id,
              user: req.user._id,
            },
            {
              $set: {
                title,
              },
            },
          );
        })
        .catch((error) => {
          console.error(
            "Background chat title generation failed:",
            error?.message,
          );
        });
    }

    return res.json(chat);
  } catch (error) {
    console.error("Save message error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};
