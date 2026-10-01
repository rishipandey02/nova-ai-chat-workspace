import React from "react";
import Sidebar from "./Sidebar";
import Chat from "./Chat";

const ChatPage = () => {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-zinc-950">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <Chat />
      </main>
    </div>
  );
};

export default ChatPage;