import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  chats: [],
  currentChat: null,
  tempMessage: "",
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
      state.currentChat.messages[state.currentChat.messages.length - 1] =
        action.payload;
    },
    updateChat: (state, action) => {
      const updatedChat = action.payload;

      state.chats = state.chats.map((chat) =>
        chat._id === updatedChat._id ? updatedChat : chat,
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
  updateChat,
} = chatSlice.actions;

export default chatSlice.reducer;
