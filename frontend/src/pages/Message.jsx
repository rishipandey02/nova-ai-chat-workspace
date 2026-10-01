import React, { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Check, User, Sparkles, FileText } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

const Message = ({ message }) => {
  const [copied, setCopied] = useState(false);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("nova-theme") || "dark";
  });

  const isUser = message.role === "user";
  const isDark = theme === "dark";

  useEffect(() => {
    const syncTheme = () => {
      setTheme(localStorage.getItem("nova-theme") || "dark");
    };

    const observer = new MutationObserver(syncTheme);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  async function handleCopy() {
    if (!message.content) return;

    try {
      await navigator.clipboard.writeText(message.content);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch (error) {
      console.error("Failed to copy message:", error);
    }
  }

  return (
    <div
      className={`group flex w-full px-3 py-2.5 sm:px-5 sm:py-3 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`flex w-full max-w-3xl gap-3 ${
          isUser ? "flex-row-reverse" : "flex-row"
        }`}
      >
        {/* Avatar */}
        <div
          className={`
            mt-1 flex h-8 w-8 shrink-0
            items-center justify-center
            rounded-xl text-white
            ${
              isUser
                ? isDark
                  ? "bg-zinc-700"
                  : "bg-zinc-200 text-zinc-700"
                : "bg-gradient-to-br from-violet-600 to-blue-600"
            }
          `}
        >
          {isUser ? <User size={16} /> : <Sparkles size={16} />}
        </div>

        {/* Message */}
        <div
          className={`min-w-0 ${
            isUser
              ? "w-fit max-w-[88%] sm:max-w-[680px]"
              : "min-w-0 flex-1 max-w-[820px]"
          }`}
        >
          <div
            className={`
    relative rounded-2xl
    px-4 py-3 text-sm leading-7
    ${
      isUser
        ? "rounded-tr-md bg-blue-600 text-white shadow-sm shadow-blue-950/20"
        : isDark
          ? "rounded-tl-md bg-zinc-900/90 text-zinc-100 ring-1 ring-zinc-800/80"
          : "rounded-tl-md bg-white text-zinc-800 ring-1 ring-zinc-200 shadow-sm"
    }
  `}
          >
            {/* Image */}
            {(message.image || message.attachment?.url) && (
              <img
                src={
                  message.attachment?.type === "image"
                    ? message.attachment.url
                    : message.image
                }
                alt={message.attachment?.name || "Uploaded image"}
                className={`
  mb-3 block max-h-[360px] max-w-[min(100%,420px)]
  rounded-xl object-contain
  ${
    isUser
      ? "ring-1 ring-white/10"
      : isDark
        ? "ring-1 ring-zinc-700"
        : "ring-1 ring-zinc-200"
  }
`}
              />
            )}

            {/* Attachment */}
            {message.attachment && message.attachment.type === "pdf" && (
              <div
                className={`
      mb-3 flex items-center gap-3 rounded-xl border
      px-3 py-3
      ${
        isUser
          ? "border-blue-400/30 bg-blue-500/20"
          : isDark
            ? "border-zinc-700 bg-zinc-800/70"
            : "border-zinc-200 bg-zinc-50"
      }
    `}
              >
                <div
                  className={`
        flex h-10 w-10 shrink-0 items-center justify-center
        rounded-lg
        ${
          isUser
            ? "bg-blue-500/30 text-white"
            : isDark
              ? "bg-zinc-700 text-zinc-300"
              : "bg-white text-zinc-600 ring-1 ring-zinc-200"
        }
      `}
                >
                  <FileText size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`
          truncate text-sm font-medium
          ${isUser ? "text-white" : isDark ? "text-zinc-100" : "text-zinc-800"}
        `}
                  >
                    {message.attachment.name || "Attached document"}
                  </p>

                  <p
                    className={`
          mt-0.5 text-xs
          ${
            isUser
              ? "text-blue-100"
              : isDark
                ? "text-zinc-500"
                : "text-zinc-500"
          }
        `}
                  >
                    {message.attachment.type === "pdf"
                      ? "PDF document"
                      : message.attachment.mimeType || "Attachment"}
                  </p>
                </div>
              </div>
            )}

            {/* Empty assistant message */}
            {!isUser && !message.content && (
              <div className="flex items-center gap-1 py-1">
                <span
                  className={`
                      h-2 w-2 animate-bounce
                      rounded-full
                      ${isDark ? "bg-zinc-500" : "bg-zinc-400"}
                    `}
                />

                <span
                  className={`
                      h-2 w-2 animate-bounce
                      rounded-full
                      [animation-delay:120ms]
                      ${isDark ? "bg-zinc-500" : "bg-zinc-400"}
                    `}
                />

                <span
                  className={`
                      h-2 w-2 animate-bounce
                      rounded-full
                      [animation-delay:240ms]
                      ${isDark ? "bg-zinc-500" : "bg-zinc-400"}
                    `}
                />
              </div>
            )}

            {/* Markdown */}

            {message.content && (
              <div
                className={
                  isUser
                    ? "prose prose-invert max-w-none prose-p:my-1"
                    : isDark
                      ? `
            prose prose-invert max-w-none
            prose-p:my-2
            prose-headings:mt-4
            prose-headings:mb-3
            prose-headings:text-zinc-100
            prose-strong:text-white
          `
                      : `
            prose max-w-none
            prose-p:my-2
            prose-headings:mt-4
            prose-headings:mb-3
            prose-headings:text-zinc-900
            prose-strong:text-zinc-950
            prose-code:text-zinc-800
          `
                }
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || "");

                      if (match) {
                        return (
                          <div
                            className={`
                              my-3 overflow-hidden
                              rounded-xl border
                              ${
                                isDark
                                  ? "border-zinc-700 bg-zinc-950"
                                  : "border-zinc-300 bg-zinc-950"
                              }
                            `}
                          >
                            <div
                              className={`
                                flex items-center
                                justify-between
                                border-b px-3 py-2
                                ${
                                  isDark ? "border-zinc-800" : "border-zinc-800"
                                }
                              `}
                            >
                              <span className="text-xs text-zinc-500">
                                {match[1]}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  navigator.clipboard.writeText(
                                    String(children),
                                  )
                                }
                                className="rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-white"
                                title="Copy code"
                              >
                                <Copy size={14} />
                              </button>
                            </div>

                            <SyntaxHighlighter
                              style={oneDark}
                              language={match[1]}
                              PreTag="div"
                              customStyle={{
                                margin: 0,
                                padding: "16px",
                                background: "transparent",
                                fontSize: "0.85rem",
                              }}
                            >
                              {String(children).replace(/\n$/, "")}
                            </SyntaxHighlighter>
                          </div>
                        );
                      }

                      return (
                        <code
                          className={`
                            rounded px-1.5 py-0.5
                            text-sm
                            ${
                              isUser
                                ? "bg-blue-500/40 text-white"
                                : isDark
                                  ? "bg-zinc-800 text-zinc-200"
                                  : "bg-zinc-100 text-zinc-800"
                            }
                          `}
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    },

                    ul({ children }) {
                      return (
                        <ul className="my-2 list-disc pl-5">{children}</ul>
                      );
                    },

                    ol({ children }) {
                      return (
                        <ol className="my-2 list-decimal pl-5">{children}</ol>
                      );
                    },

                    a({ children, ...props }) {
                      return (
                        <a
                          {...props}
                          target="_blank"
                          rel="noreferrer"
                          className={`
                            underline
                            underline-offset-2
                            ${
                              isUser
                                ? "text-blue-100 hover:text-white"
                                : "text-blue-500 hover:text-blue-600"
                            }
                          `}
                        >
                          {children}
                        </a>
                      );
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}
          </div>

          {/* Assistant actions */}
          {!isUser && message.content && (
            <div
              className={`
                  mt-1 flex items-center gap-1
                  opacity-0 transition
                  group-hover:opacity-100
                `}
            >
              <button
                type="button"
                onClick={handleCopy}
                className={`
                    flex items-center gap-1
                    rounded-lg px-2 py-1
                    text-xs transition
                    ${
                      isDark
                        ? "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200"
                        : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                    }
                  `}
              >
                {copied ? (
                  <>
                    <Check size={13} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    Copy
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Message;
