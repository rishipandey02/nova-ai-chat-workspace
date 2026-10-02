import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
    },

    content: {
      type: String,
    },

   attachment: {
  type: {
    type: String,
    enum: ["image", "pdf"],
  },
  name: String,
  mimeType: String,
  url: String,
  extractedText: String,
   documentId: String,
}
  },
  { timestamps: true },
);
const chatSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    title: {
      type: String,
      default: "New Chat",
    },
    messages: [messageSchema],
  },
  { timestamps: true },
);

const chatModel = mongoose.model("Chat", chatSchema);

export default chatModel;
