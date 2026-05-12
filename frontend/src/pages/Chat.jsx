import React from "react";
import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useChat } from "../hooks/useChat";
import Message from "./Message";

const Chat = () => {
  const { handleGetAIResponse } = useChat();
  const currentChat = useSelector((state) => state.chat.currentChat);
  const [message, setMessage] = useState("");
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentChat]);

  async function handleSubmit(e) {
    e.preventDefault();
 console.log("submit clicked")
 console.log(currentChat)

    if (!message.trim()  || !currentChat) {
      console.log("condition failed")
      return;}

      console.log("api calling")

    await handleGetAIResponse({
      chatId: currentChat._id,
      content: message,
    });
 
    console.log("api called")

    setMessage("");
  }
  return (
   <div className="flex flex-col h-screen bg-zinc-950 text-white scrollbar-hide">
  <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
    {currentChat?.messages?.map((msg, index) => (
      <Message key={index} message={msg} />
    ))}
    <div ref={bottomRef}></div>
  </div>

  <form
    onSubmit={handleSubmit}
    className="p-4 border-t border-zinc-800 bg-zinc-900"
  >
    <div className="flex items-center gap-3 bg-zinc-800 rounded-2xl px-3 py-2 shadow-lg">
      <input
        value={message}
        onChange={(e) => {
          setMessage(e.target.value);
        }}
        className="flex-1 bg-transparent px-2 py-2 outline-none text-sm placeholder:text-zinc-400"
        placeholder="Ask anything..."
      />

      <button
        type="submit"
        className="bg-white text-black px-5 py-2 rounded-xl font-medium hover:bg-zinc-200 transition-all duration-200"
      >
        Send
      </button>
    </div>
  </form>
</div>
  );
};

export default Chat;
