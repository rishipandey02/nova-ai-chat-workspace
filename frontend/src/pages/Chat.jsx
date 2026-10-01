import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Plus,
  ImagePlus,
  FileText,
  X,
  Square,
  Mic,
  Camera,
} from "lucide-react";
import { useSelector } from "react-redux";
import { useChat } from "../hooks/useChat";
import Message from "./Message";

const Chat = () => {
  const {
    handleGetAIResponse,
    handleImageAIResponse,
    handlePDFResponse,
    stopGenerating,
  } = useChat();

  const currentChat = useSelector((state) => state.chat.currentChat);

  const isGenerating = useSelector((state) => state.chat.isGenerating);

  const generationStatus = useSelector((state) => state.chat.generationStatus);

  const [message, setMessage] = useState("");
  const [selectedAttachment, setSelectedAttachment] = useState(null);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("nova-theme") || "dark";
  });

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);
  const cameraInputRef = useRef(null);
  const recognitionRef = useRef(null);

  const [isListening, setIsListening] = useState(false);
  const [isAttachmentMenuOpen, setIsAttachmentMenuOpen] = useState(false);

  const attachmentPreviewUrlRef = useRef(null);

  const isDark = theme === "dark";

  useEffect(() => {
    const syncTheme = () => {
      setTheme(localStorage.getItem("nova-theme") || "dark");
    };

    window.addEventListener("storage", syncTheme);

    const observer = new MutationObserver(() => {
      syncTheme();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      window.removeEventListener("storage", syncTheme);

      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [currentChat?.messages?.length]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();

      if (attachmentPreviewUrlRef.current) {
        URL.revokeObjectURL(attachmentPreviewUrlRef.current);
      }
    };
  }, []);

  function resizeTextarea() {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";

    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }

  function handleMessageChange(e) {
    setMessage(e.target.value);
    resizeTextarea();
  }

  function handleSelectAttachment(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      return;
    }

    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      return;
    }

    if (attachmentPreviewUrlRef.current) {
      URL.revokeObjectURL(attachmentPreviewUrlRef.current);

      attachmentPreviewUrlRef.current = null;
    }

    let previewUrl = null;

    if (file.type.startsWith("image/")) {
      previewUrl = URL.createObjectURL(file);
      attachmentPreviewUrlRef.current = previewUrl;
    }

    setSelectedAttachment({
      file,
      type: file.type.startsWith("image/") ? "image" : "pdf",
      previewUrl,
    });

    e.target.value = "";
    setIsAttachmentMenuOpen(false);
  }

  function removeSelectedAttachment() {
    if (attachmentPreviewUrlRef.current) {
      URL.revokeObjectURL(attachmentPreviewUrlRef.current);

      attachmentPreviewUrlRef.current = null;
    }

    setSelectedAttachment(null);
  }

  async function handleSubmit(e) {
    e?.preventDefault();

    if (isGenerating) return;

    const trimmedMessage = message.trim();

    if (!trimmedMessage && !selectedAttachment) {
      return;
    }

    if (!currentChat?._id) {
      return;
    }

    try {
      if (selectedAttachment?.type === "pdf") {
        await handlePDFResponse({
          chatId: currentChat._id,
          file: selectedAttachment.file,
          prompt: trimmedMessage,
        });

        removeSelectedAttachment();
        setMessage("");

        if (textareaRef.current) {
          textareaRef.current.style.height = "auto";
        }

        return;
      }

      if (selectedAttachment?.type === "image") {
        await handleImageAIResponse({
          chatId: currentChat._id,
          image: selectedAttachment.file,
          prompt: trimmedMessage,
        });

        removeSelectedAttachment();
        setMessage("");

        if (textareaRef.current) {
          textareaRef.current.style.height = "auto";
        }

        return;
      }

      await handleGetAIResponse({
        chatId: currentChat._id,
        content: trimmedMessage,
      });

      setMessage("");

      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    } catch (error) {
      console.error("Chat submit failed:", error);
    }
  }

  function toggleVoiceInput() {
    if (isGenerating) return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      setMessage(transcript);
      resizeTextarea();
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);

      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }
  const canSend =
    !isGenerating && (message.trim().length > 0 || selectedAttachment);

  return (
    <div
      className={`
        flex h-dvh min-w-0 flex-1 flex-col
        transition-colors duration-200
        ${isDark ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900"}
      `}
    >
      {/* Header */}
      <header
        className={`
          flex h-14 shrink-0 items-center
          border-b px-4 sm:px-6
          ${
            isDark
              ? "border-zinc-800/80 bg-zinc-950"
              : "border-zinc-200 bg-white"
          }
        `}
      >
        <div className="min-w-0">
          <h1
            className={`
              truncate text-sm font-semibold
              ${isDark ? "text-zinc-100" : "text-zinc-900"}
            `}
          >
            {currentChat?.title || "New Chat"}
          </h1>

          <p
            className={`
              text-xs
              ${isDark ? "text-zinc-500" : "text-zinc-500"}
            `}
          >
            NOVA AI Workspace
          </p>
        </div>
      </header>

      {/* Messages */}
      <main
        className={`
          min-h-0 flex-1 overflow-y-auto
          ${isDark ? "bg-zinc-950" : "bg-zinc-50"}
        `}
      >
        <div className="mx-auto w-full max-w-5xl py-4 sm:py-6">
          {!currentChat?.messages?.length && (
            <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-blue-950/30">
                <span className="text-2xl font-bold text-white">N</span>
              </div>

              <h2
                className={`
                  text-2xl font-semibold tracking-tight
                  sm:text-3xl
                  ${isDark ? "text-zinc-100" : "text-zinc-900"}
                `}
              >
                How can I help?
              </h2>

              <p
                className={`
                  mt-2 max-w-md text-sm leading-6
                  ${isDark ? "text-zinc-500" : "text-zinc-500"}
                `}
              >
                Ask a question, upload an image, or explore something with NOVA.
              </p>
            </div>
          )}

          {currentChat?.messages?.map((msg, index) => (
            <Message key={`${currentChat._id}-${index}`} message={msg} />
          ))}

          <div ref={bottomRef} />
        </div>
      </main>

      {/* Generation status */}
      {isGenerating && (
        <div
          className={`
            px-3 pb-2 sm:px-5
            ${isDark ? "bg-zinc-950" : "bg-zinc-50"}
          `}
        >
          <div
            className={`
              mx-auto flex w-full max-w-3xl
              items-center justify-between
              rounded-xl border px-4 py-3
              ${
                isDark
                  ? "border-zinc-800 bg-zinc-900"
                  : "border-zinc-200 bg-white"
              }
            `}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex shrink-0 gap-1">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:240ms]" />
              </div>

              <span
                className={`
                  truncate text-sm
                  ${isDark ? "text-zinc-300" : "text-zinc-600"}
                `}
              >
                {generationStatus === "reading-pdf"
                  ? "Reading PDF..."
                  : generationStatus === "searching"
                    ? "Searching the web..."
                    : "Generating response..."}
              </span>
            </div>

            <button
              type="button"
              onClick={stopGenerating}
              className={`
                ml-3 flex shrink-0
                items-center gap-2 rounded-lg
                border px-3 py-1.5 text-xs
                font-medium transition
                ${
                  isDark
                    ? "border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                    : "border-zinc-300 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                }
              `}
            >
              <Square size={12} />
              Stop
            </button>
          </div>
        </div>
      )}

      {/* Composer */}
      <div
        className={`
          shrink-0 border-t px-3 pb-3 pt-3
          sm:px-5 sm:pb-5
          ${
            isDark
              ? "border-zinc-800/80 bg-zinc-950"
              : "border-zinc-200 bg-zinc-50"
          }
        `}
      >
        <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl">
          {selectedAttachment && (
            <div className="mb-2">
              {selectedAttachment.type === "image" ? (
                <div className="relative inline-block overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900">
                  <img
                    src={selectedAttachment.previewUrl}
                    alt="Selected"
                    className="h-24 w-24 object-cover"
                  />

                  <button
                    type="button"
                    onClick={removeSelectedAttachment}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black"
                  >
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <div className="flex w-fit max-w-full items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-400">
                    <FileText size={18} />
                  </div>

                  <div className="min-w-0">
                    <p className="max-w-[220px] truncate text-sm font-medium text-zinc-200">
                      {selectedAttachment.file.name}
                    </p>

                    <p className="text-xs text-zinc-500">PDF document</p>
                  </div>

                  <button
                    type="button"
                    onClick={removeSelectedAttachment}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}
            </div>
          )}
          {/* Composer box */}
<div
  className={`
    relative flex items-end gap-2
    rounded-2xl border p-2
    shadow-lg transition-all duration-200
    ${
      isDark
        ? "border-zinc-700/80 bg-zinc-900/95 shadow-black/20 focus-within:border-zinc-600"
        : "border-zinc-300 bg-white shadow-zinc-200/60 focus-within:border-zinc-400"
    }
  `}
>
  {/* Attachment menu */}
  {isAttachmentMenuOpen && (
    <div
      className={`
        absolute bottom-[calc(100%+10px)] left-0
        w-52 overflow-hidden rounded-2xl border
        p-1.5 shadow-2xl backdrop-blur-xl
        ${
          isDark
            ? "border-zinc-700 bg-zinc-900/95"
            : "border-zinc-200 bg-white/95"
        }
      `}
    >
      {/* Image */}
      <button
        type="button"
        disabled={isGenerating}
        onClick={() => {
          setIsAttachmentMenuOpen(false);
          fileInputRef.current?.click();
        }}
        className={`
          flex w-full items-center gap-3
          rounded-xl px-3 py-2.5 text-left
          transition
          disabled:opacity-40
          ${
            isDark
              ? "text-zinc-200 hover:bg-zinc-800"
              : "text-zinc-700 hover:bg-zinc-100"
          }
        `}
      >
        <span
          className={`
            flex h-9 w-9 shrink-0 items-center
            justify-center rounded-xl
            ${
              isDark
                ? "bg-zinc-800 text-zinc-300"
                : "bg-zinc-100 text-zinc-600"
            }
          `}
        >
          <ImagePlus size={18} />
        </span>

        <span>
          <span className="block text-sm font-medium">
            Upload image
          </span>

          <span
            className={`
              block text-[11px]
              ${isDark ? "text-zinc-500" : "text-zinc-400"}
            `}
          >
            PNG, JPG or WebP
          </span>
        </span>
      </button>

      {/* Camera */}
      <button
        type="button"
        disabled={isGenerating}
        onClick={() => {
          setIsAttachmentMenuOpen(false);
          cameraInputRef.current?.click();
        }}
        className={`
          flex w-full items-center gap-3
          rounded-xl px-3 py-2.5 text-left
          transition
          disabled:opacity-40
          ${
            isDark
              ? "text-zinc-200 hover:bg-zinc-800"
              : "text-zinc-700 hover:bg-zinc-100"
          }
        `}
      >
        <span
          className={`
            flex h-9 w-9 shrink-0 items-center
            justify-center rounded-xl
            ${
              isDark
                ? "bg-zinc-800 text-zinc-300"
                : "bg-zinc-100 text-zinc-600"
            }
          `}
        >
          <Camera size={18} />
        </span>

        <span>
          <span className="block text-sm font-medium">
            Use camera
          </span>

          <span
            className={`
              block text-[11px]
              ${isDark ? "text-zinc-500" : "text-zinc-400"}
            `}
          >
            Take a photo
          </span>
        </span>
      </button>

      {/* PDF */}
      <button
        type="button"
        disabled={isGenerating}
        onClick={() => {
          setIsAttachmentMenuOpen(false);
          fileInputRef.current?.click();
        }}
        className={`
          flex w-full items-center gap-3
          rounded-xl px-3 py-2.5 text-left
          transition
          disabled:opacity-40
          ${
            isDark
              ? "text-zinc-200 hover:bg-zinc-800"
              : "text-zinc-700 hover:bg-zinc-100"
          }
        `}
      >
        <span
          className={`
            flex h-9 w-9 shrink-0 items-center
            justify-center rounded-xl
            ${
              isDark
                ? "bg-zinc-800 text-zinc-300"
                : "bg-zinc-100 text-zinc-600"
            }
          `}
        >
          <FileText size={18} />
        </span>

        <span>
          <span className="block text-sm font-medium">
            Upload PDF
          </span>

          <span
            className={`
              block text-[11px]
              ${isDark ? "text-zinc-500" : "text-zinc-400"}
            `}
          >
            Ask questions about a document
          </span>
        </span>
      </button>
    </div>
  )}

  {/* Add attachment */}
  <button
    type="button"
    disabled={isGenerating}
    onClick={() =>
      setIsAttachmentMenuOpen(
        (previous) => !previous,
      )
    }
    className={`
      mb-0.5 flex h-9 w-9 shrink-0
      items-center justify-center rounded-xl
      transition
      disabled:cursor-not-allowed
      disabled:opacity-40
      ${
        isAttachmentMenuOpen
          ? isDark
            ? "bg-zinc-800 text-zinc-100"
            : "bg-zinc-100 text-zinc-900"
          : isDark
            ? "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
      }
    `}
    title="Add attachment"
  >
    <Plus
      size={19}
      className={`
        transition-transform duration-200
        ${isAttachmentMenuOpen ? "rotate-45" : ""}
      `}
    />
  </button>

  {/* Textarea */}
  <textarea
    ref={textareaRef}
    value={message}
    onChange={handleMessageChange}
    onKeyDown={handleKeyDown}
    disabled={isGenerating}
    rows={1}
    placeholder={
      selectedAttachment
        ? selectedAttachment.type === "pdf"
          ? "Ask about this PDF..."
          : "Ask about this image..."
        : "Message NOVA..."
    }
    className={`
      max-h-[180px] min-h-9 flex-1
      resize-none bg-transparent
      px-1 py-2 text-sm leading-5
      outline-none disabled:cursor-not-allowed
      disabled:opacity-50
      ${
        isDark
          ? "text-white placeholder:text-zinc-500"
          : "text-zinc-900 placeholder:text-zinc-400"
      }
    `}
  />

  {/* Voice */}
  <button
    type="button"
    disabled={isGenerating}
    onClick={toggleVoiceInput}
    className={`
      mb-0.5 flex h-9 w-9 shrink-0
      items-center justify-center rounded-xl
      transition
      disabled:cursor-not-allowed
      disabled:opacity-40
      ${
        isListening
          ? "bg-red-500/15 text-red-400"
          : isDark
            ? "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
      }
    `}
    title={
      isListening
        ? "Stop voice input"
        : "Voice input"
    }
  >
    <Mic
      size={18}
      className={
        isListening
          ? "animate-pulse"
          : ""
      }
    />
  </button>

  {/* Send */}
  <button
    type={isGenerating ? "button" : "submit"}
    disabled={!canSend}
    className={`
      mb-0.5 flex h-9 w-9 shrink-0
      items-center justify-center rounded-xl
      transition
      ${
        isDark
          ? "bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500"
          : "bg-zinc-900 text-white hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400"
      }
      disabled:cursor-not-allowed
    `}
    title="Send"
  >
    <ArrowUp size={18} />
  </button>

  {/* Hidden image/PDF picker */}
  <input
    ref={fileInputRef}
    type="file"
    accept="image/png,image/jpeg,image/webp,application/pdf"
    className="hidden"
    onChange={handleSelectAttachment}
  />

  {/* Hidden camera picker */}
  <input
    ref={cameraInputRef}
    type="file"
    accept="image/*"
    capture="environment"
    className="hidden"
    onChange={handleSelectAttachment}
  />
</div>

          <p
            className={`
              mt-2 text-center text-[11px]
              ${isDark ? "text-zinc-600" : "text-zinc-400"}
            `}
          >
            Enter to send · Shift + Enter for new line
          </p>
        </form>
      </div>
    </div>
  );
};

export default Chat;
