import { useEffect } from "react";
import React from "react";
import { getChats, createChat } from "../services/chat.api";
import { useDispatch, useSelector } from "react-redux";
import { setChats, setCurrentChat } from "../features/chats/state/chat.slice";

const Sidebar = () => {
  const dispatch = useDispatch();

  const chats = useSelector((state) => state.chat.chats);
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    loadChats();
  }, []);

  async function loadChats() {
    const data = await getChats();

    dispatch(setChats(data));
  }

  async function handleNewChat() {
    const data = await createChat();
    console.log("new chat data", data);
    dispatch(setCurrentChat(data));

    loadChats();
  }

  return (
   <div className="w-72 h-screen bg-zinc-950 text-white border-r border-zinc-800 p-4 flex flex-col">
  
  {/* Top Section */}
  <div>
    <h1 className="text-2xl font-bold mb-6">
      gyan<span className="text-zinc-400">.ai</span>
    </h1>

    <button
      onClick={handleNewChat}
      className="w-full bg-white text-black py-3 rounded-xl font-medium hover:bg-zinc-200 transition-all duration-200 mb-4"
    >
      New Chat
    </button>
  </div>

  {/* Middle Scrollable Chats */}
  <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col gap-2 pr-1">
    {chats.map((chat) => (
      <div
        key={chat._id}
        onClick={() => {
          console.log(chat);
          dispatch(setCurrentChat(chat));
        }}
        className="bg-zinc-900 hover:bg-zinc-800 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 text-sm text-zinc-200"
      >
        {chat.title}
      </div>
    ))}
  </div>

  {/* Bottom Fixed User Section */}
  <div className="border-t border-zinc-800 pt-4 mt-4">
    <div className="flex items-center gap-3 bg-zinc-900 hover:bg-zinc-800 transition-all duration-300 p-3 rounded-2xl cursor-pointer">
      
      <img
        src={user?.avatar}
        alt="profile"
        className="w-11 h-11 rounded-full object-cover border border-zinc-700"
      />

      <div className="overflow-hidden">
        <p className="text-sm font-medium truncate">
          {user?.name}
        </p>
      </div>
    </div>
  </div>
</div>
  );
};

export default Sidebar;
