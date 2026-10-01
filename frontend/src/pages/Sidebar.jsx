import React, { useEffect, useState } from "react";
import {
  Menu,
  MessageSquare,
  Plus,
  X,
  LogOut,
  User,
  Sun,
  Moon,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  setChats,
  setCurrentChat,
} from "../features/chats/state/chat.slice";
import {
  getChats,
  createChat,
} from "../services/chat.api";
import { logoutUser } from "../features/chats/state/auth.slice";
import { logout } from "../services/auth.api";

const Sidebar = () => {
  const dispatch = useDispatch();

  const chats = useSelector(
    (state) => state.chat.chats,
  );

  const currentChat = useSelector(
    (state) => state.chat.currentChat,
  );

  const user = useSelector(
    (state) => state.auth.user,
  );

  const [theme, setTheme] = useState(() => {
    return (
      localStorage.getItem("nova-theme") ||
      "dark"
    );
  });

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const isDark = theme === "dark";

  useEffect(() => {
    document.documentElement.dataset.theme =
      theme;
  }, [theme]);

  useEffect(() => {
    loadChats();
  }, []);

  async function loadChats() {
    try {
      setLoading(true);

      const data = await getChats();

      dispatch(setChats(data));

      if (
        !currentChat &&
        data.length > 0
      ) {
        dispatch(setCurrentChat(data[0]));
      }
    } catch (error) {
      console.error(
        "Failed to load chats:",
        error,
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleNewChat() {
    try {
      const chat = await createChat();

      dispatch(
        setChats([
          chat,
          ...chats,
        ]),
      );

      dispatch(setCurrentChat(chat));

      setIsOpen(false);
    } catch (error) {
      console.error(
        "Failed to create chat:",
        error,
      );
    }
  }

  function handleSelectChat(chat) {
    dispatch(setCurrentChat(chat));
    setIsOpen(false);
  }

  function toggleTheme() {
    const nextTheme = isDark
      ? "light"
      : "dark";

    setTheme(nextTheme);

    document.documentElement.dataset.theme =
      nextTheme;

    localStorage.setItem(
      "nova-theme",
      nextTheme,
    );
  }

 async function handleLogout() {
  try {
    await logout();
  } catch (error) {
    console.error("Logout failed:", error);
  } finally {
    dispatch(logoutUser());
    window.location.href = "/login";
  }
}

  return (
    <>
      {/* Mobile trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`
          fixed left-3 top-3 z-40 flex h-9 w-9
          items-center justify-center rounded-xl
          border shadow-lg transition lg:hidden
          ${
            isDark
              ? "border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-900"
              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
          }
        `}
        aria-label="Open sidebar"
      >
        <Menu size={18} />
      </button>

      {/* Mobile overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-[280px]
          shrink-0 flex-col border-r
          transition-transform duration-200
          lg:static lg:z-auto lg:translate-x-0
          ${
            isOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
          ${
            isDark
              ? "border-zinc-800 bg-zinc-950"
              : "border-zinc-200 bg-white"
          }
        `}
      >
        {/* Header */}
        <div
          className={`
            flex h-14 items-center justify-between
            border-b px-3
            ${
              isDark
                ? "border-zinc-800/80"
                : "border-zinc-200"
            }
          `}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-sm font-bold text-white">
              N
            </div>

            <div>
              <div
                className={`text-sm font-semibold ${
                  isDark
                    ? "text-white"
                    : "text-zinc-900"
                }`}
              >
                NOVA
              </div>

              <div
                className={`text-[10px] uppercase tracking-wider ${
                  isDark
                    ? "text-zinc-600"
                    : "text-zinc-500"
                }`}
              >
                AI Workspace
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className={`
              flex h-8 w-8 items-center
              justify-center rounded-lg
              transition lg:hidden
              ${
                isDark
                  ? "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              }
            `}
          >
            <X size={18} />
          </button>
        </div>

        {/* New chat */}
        <div className="p-3">
          <button
            type="button"
            onClick={handleNewChat}
            className={`
              flex w-full items-center
              justify-center gap-2 rounded-xl
              px-4 py-2.5 text-sm font-medium
              transition
              ${
                isDark
                  ? "bg-white text-black hover:bg-zinc-200"
                  : "bg-zinc-900 text-white hover:bg-zinc-800"
              }
            `}
          >
            <Plus size={17} />
            New chat
          </button>
        </div>

        {/* Chat list */}
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          <div
            className={`
              px-2 pb-2 pt-1 text-[10px]
              font-semibold uppercase tracking-widest
              ${
                isDark
                  ? "text-zinc-600"
                  : "text-zinc-500"
              }
            `}
          >
            Recent chats
          </div>

          {loading ? (
            <div className="space-y-2 px-1">
              {Array.from({
                length: 5,
              }).map((_, index) => (
                <div
                  key={index}
                  className={`h-10 animate-pulse rounded-xl ${
                    isDark
                      ? "bg-zinc-900"
                      : "bg-zinc-100"
                  }`}
                />
              ))}
            </div>
          ) : chats.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <MessageSquare
                size={22}
                className={`mx-auto mb-2 ${
                  isDark
                    ? "text-zinc-700"
                    : "text-zinc-300"
                }`}
              />

              <p
                className={`text-xs ${
                  isDark
                    ? "text-zinc-600"
                    : "text-zinc-500"
                }`}
              >
                No conversations yet
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {chats.map((chat) => {
                const active =
                  currentChat?._id ===
                  chat._id;

                return (
                  <button
                    key={chat._id}
                    type="button"
                    onClick={() =>
                      handleSelectChat(chat)
                    }
                    className={`
                      group flex w-full items-center
                      gap-2.5 rounded-xl px-3 py-2.5
                      text-left text-sm transition
                      ${
                        active
                          ? isDark
                            ? "bg-zinc-800 text-white"
                            : "bg-zinc-100 text-zinc-900"
                          : isDark
                            ? "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                            : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                      }
                    `}
                  >
                    <MessageSquare
                      size={16}
                      className={`
                        shrink-0
                        ${
                          active
                            ? "text-blue-500"
                            : isDark
                              ? "text-zinc-600"
                              : "text-zinc-400"
                        }
                      `}
                    />

                    <span className="min-w-0 flex-1 truncate">
                      {chat.title ||
                        "New Chat"}
                    </span>

                    {active && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* User section */}
        <div
          className={`
            border-t p-3
            ${
              isDark
                ? "border-zinc-800/80"
                : "border-zinc-200"
            }
          `}
        >
          <div className="flex items-center gap-2 rounded-xl px-1 py-2">
            {/* Avatar */}
            <div
              className={`
                flex h-9 w-9 shrink-0
                items-center justify-center
                overflow-hidden rounded-full
                ${
                  isDark
                    ? "bg-zinc-800 text-zinc-400"
                    : "bg-zinc-100 text-zinc-500"
                }
              `}
            >
              {user?.picture ? (
                <img
                  src={user.picture}
                  alt={
                    user.name ||
                    "User"
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                <User size={17} />
              )}
            </div>

            {/* User info */}
            <div className="min-w-0 flex-1">
              <p
                className={`
                  truncate text-sm font-medium
                  ${
                    isDark
                      ? "text-zinc-200"
                      : "text-zinc-800"
                  }
                `}
              >
                {user?.name ||
                  user?.displayName ||
                  "User"}
              </p>

              <p
                className={`
                  truncate text-xs
                  ${
                    isDark
                      ? "text-zinc-600"
                      : "text-zinc-500"
                  }
                `}
              >
                {user?.email ||
                  "Signed in"}
              </p>
            </div>

            {/* Theme */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-lg transition
                ${
                  isDark
                    ? "text-zinc-500 hover:bg-zinc-900 hover:text-yellow-300"
                    : "text-zinc-500 hover:bg-zinc-100 hover:text-blue-600"
                }
              `}
              title={
                isDark
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
            >
              {isDark ? (
                <Sun size={16} />
              ) : (
                <Moon size={16} />
              )}
            </button>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className={`
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-lg transition
                ${
                  isDark
                    ? "text-zinc-600 hover:bg-zinc-900 hover:text-red-400"
                    : "text-zinc-500 hover:bg-zinc-100 hover:text-red-500"
                }
              `}
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;