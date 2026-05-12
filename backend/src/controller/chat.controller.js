import chatModel from "../models/chat.model.js";

export const createChat = async (req, res) => {
  try {
    const chat = await chatModel.create({
      user: req.user._id,
      title: "New Chat",
      messages: [],
    });
    res.status(201).json(chat);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getChats = async (req, res) => {
  try {
    const chats = await chatModel.find({
      user: req.user._id,
    });
    res.json(chats);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getSingleChat = async (req, res) => {
  try {
    const chat = await chatModel.findById(req.params.id);
    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const saveMessage = async (req, res) => {
  try {
    const { chatId, role, content } = req.body;
    const chat = await chatModel.findById(chatId);
    chat.messages.push({
      role,
      content,
    });

    // first message --> title
    if (chat.messages.length === 1 && role === "user") {
      chat.title = content.slice(0, 30);
    }
    await chat.save();

    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
