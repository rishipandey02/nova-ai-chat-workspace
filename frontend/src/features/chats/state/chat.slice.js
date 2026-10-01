import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  chats: [],
  currentChat: null,
  tempMessage: "",
  isGenerating: false,
  generationStatus: null,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,

  reducers: {
    setChats: (state, action) => {
      state.chats = action.payload;
    },

    setCurrentChat: (state, action) => {
      state.currentChat = action.payload;
    },

    setGenerating: (state, action) => {
      state.isGenerating = action.payload;
    },

    setGenerationStatus: (state, action) => {
      state.generationStatus = action.payload;
    },

    appendMessage: (state, action) => {
      if (!state.currentChat.messages) {
        state.currentChat.messages = [];
      }

      state.currentChat.messages.push(action.payload);
    },

    appendTempMessage: (state, action) => {
      state.tempMessage = action.payload;
    },

    appendTempMessageContent: (state, action) => {
      state.tempMessage += action.payload;
    },

    replaceLastMessage: (state, action) => {
      if (!state.currentChat?.messages?.length) {
        return;
      }

      state.currentChat.messages[
        state.currentChat.messages.length - 1
      ] = action.payload;
    },

    /*
     * Update a specific message without depending
     * on its position in the conversation.
     */
    updateMessage: (state, action) => {
      const {
        messageIndex,
        updates,
      } = action.payload;

      if (
        !state.currentChat?.messages ||
        messageIndex < 0 ||
        messageIndex >= state.currentChat.messages.length
      ) {
        return;
      }

      Object.assign(
        state.currentChat.messages[messageIndex],
        updates,
      );
    },

    updateChat: (state, action) => {
      const updatedChat = action.payload;

      state.chats = state.chats.map((chat) =>
        chat._id === updatedChat._id
          ? updatedChat
          : chat,
      );
    },
  },
});

export const {
  setChats,
  setCurrentChat,
  appendMessage,
  appendTempMessage,
  appendTempMessageContent,
  replaceLastMessage,
  updateMessage,
  updateChat,
  setGenerating,
  setGenerationStatus,
} = chatSlice.actions;

export default chatSlice.reducer;