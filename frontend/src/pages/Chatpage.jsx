import React from "react";

import Sidebar from "../pages/Sidebar";

import Chat from "../pages/Chat";

const ChatPage = () => {
  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1">
        <Chat />
      </div>
    </div>
  );
};

export default ChatPage;