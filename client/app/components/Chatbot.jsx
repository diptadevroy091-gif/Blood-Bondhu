
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const CHAT_PREFIX = "bloodbondhu-chat-";
const GUEST_PREFIX = "bloodbondhu-guest-chat-";
const GUEST_AVATAR = "https://randomuser.me/api/portraits/men/32.jpg";

const QUICK_QUESTIONS = [
  { icon: "🩸", text: "BloodBondhu কীভাবে কাজ করে?" },
  { icon: "🔍", text: "কীভাবে রক্তদাতা খুঁজে পাব?" },
  { icon: "📋", text: "কীভাবে Donation Request তৈরি করব?" },
  { icon: "❤️", text: "কীভাবে রক্তদান করতে পারি?" },
];

const EMOJIS = [
  "😀", "😃", "😄", "😁", "😂", "🤣",
  "😊", "😍", "🥰", "😘", "😉", "😎",
  "😭", "😢", "😡", "👍", "👎", "👏",
  "🙏", "❤️", "💕", "💖", "🩸", "🎉",
  "🔥", "🤖", "💯", "🙌", "🤝", "😇",
  "💪", "✨", "🌹", "🥳", "😅", "🤗",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function cleanMessage(content = "") {
  return content
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
    .replace(/<p[^>]*>|<\/p>/gi, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/<[^>]*>/g, "")
    .replace(/^\s*#{1,6}\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/^\s*\|\s*/gm, "• ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function BotLogo({ size = 38 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="BloodBondhu AI"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="botGradient" x1="8" y1="5" x2="56" y2="60">
          <stop stopColor="#67E8F9" />
          <stop offset=".5" stopColor="#60A5FA" />
          <stop offset="1" stopColor="#A78BFA" />
        </linearGradient>
      </defs>

      <path
        d="M32 7V14"
        stroke="url(#botGradient)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <circle cx="32" cy="5" r="3" fill="#67E8F9" />

      <rect
        x="10"
        y="16"
        width="44"
        height="36"
        rx="13"
        stroke="url(#botGradient)"
        strokeWidth="3.5"
      />

      <path
        d="M10 29H5V39H10M54 29H59V39H54"
        stroke="url(#botGradient)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <rect x="17" y="25" width="30" height="17" rx="7" fill="#1E293B" />

      <circle cx="25" cy="33.5" r="3.5" fill="#67E8F9" />
      <circle cx="39" cy="33.5" r="3.5" fill="#A78BFA" />

      <path
        d="M25 47H39"
        stroke="#67E8F9"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <path
        d="M20 56H44"
        stroke="url(#botGradient)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function getAccount() {
  try {
    const token = localStorage.getItem("bloodbondhu-token");
    const savedUser = localStorage.getItem("bloodbondhu-user");

    if (token && savedUser) {
      const user = JSON.parse(savedUser);
      const identity = user?._id || user?.id || user?.email;

      if (identity) {
        return {
          key: `${CHAT_PREFIX}${encodeURIComponent(identity)}`,
          name: user?.name || user?.displayName || "",
          avatar:
            user?.avatar ||
            user?.image ||
            user?.photoURL ||
            user?.photo ||
            user?.picture ||
            user?.profileImage ||
            "",
          isGuest: false,
        };
      }
    }

    let guestId = localStorage.getItem("bloodbondhu-guest-id");

    if (!guestId) {
      guestId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      localStorage.setItem("bloodbondhu-guest-id", guestId);
    }

    return {
      key: `${GUEST_PREFIX}${guestId}`,
      name: "",
      avatar: "",
      isGuest: true,
    };
  } catch {
    return {
      key: `${GUEST_PREFIX}temporary`,
      name: "",
      avatar: "",
      isGuest: true,
    };
  }
}

export default function Chatbot() {
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isTypingMessage, setIsTypingMessage] = useState(false);

  const [userName, setUserName] = useState("");
  const [userAvatar, setUserAvatar] = useState("");
  const [storageKey, setStorageKey] = useState("");
  const [chatReady, setChatReady] = useState(false);
  const [isGuest, setIsGuest] = useState(true);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingRef = useRef(false);
  const openedOnceRef = useRef(false);

  const syncAccount = useCallback(() => {
    const account = getAccount();

    setUserName(account.name);
    setUserAvatar(account.avatar);
    setStorageKey(account.key);
    setIsGuest(account.isGuest);

    try {
      const saved = localStorage.getItem(account.key);
      setMessages(saved ? JSON.parse(saved) : []);
    } catch {
      setMessages([]);
    }

    setChatReady(true);
    openedOnceRef.current = false;
  }, []);

  useEffect(() => {
    syncAccount();
  }, [syncAccount, pathname]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (
        event.key === "bloodbondhu-token" ||
        event.key === "bloodbondhu-user" ||
        event.key === null
      ) {
        syncAccount();
      }
    };

    const handleLogout = () => {
      syncAccount();
      setIsOpen(false);
      setShowEmojiPicker(false);
      openedOnceRef.current = false;
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("bloodbondhu:logout", handleLogout);
    window.addEventListener("bloodbondhu:login", syncAccount);
    window.addEventListener("focus", syncAccount);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("bloodbondhu:logout", handleLogout);
      window.removeEventListener("bloodbondhu:login", syncAccount);
      window.removeEventListener("focus", syncAccount);
    };
  }, [syncAccount]);

  useEffect(() => {
    if (!chatReady || !storageKey) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch (error) {
      console.error("Chat history save error:", error);
    }
  }, [messages, storageKey, chatReady]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setIsOpen(false);
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading, isTypingMessage]);

  useEffect(() => {
    if (isOpen && !loading && !isTyping && !isTypingMessage) {
      inputRef.current?.focus();
    }
  }, [isOpen, loading, isTyping, isTypingMessage]);

  const typeMessage = async (content) => {
    if (typingRef.current) return;

    typingRef.current = true;
    setIsTypingMessage(true);

    const text = cleanMessage(content);

    setMessages((previous) => [
      ...previous,
      { role: "assistant", content: "" },
    ]);

    const characters = Array.from(text);

    for (let i = 0; i < characters.length; i++) {
      const currentText = characters.slice(0, i + 1).join("");

      setMessages((previous) => {
        const updated = [...previous];

        updated[updated.length - 1] = {
          role: "assistant",
          content: currentText,
        };

        return updated;
      });

      await sleep(12);
    }

    typingRef.current = false;
    setIsTypingMessage(false);
  };

  const openChatbot = async () => {
    if (!chatReady || isOpen) return;

    setIsOpen(true);

    if (messages.length > 0 || openedOnceRef.current) return;

    openedOnceRef.current = true;
    setIsTyping(true);

    await sleep(700);
    setIsTyping(false);

    const welcome = userName
      ? `হ্যালো ${userName}! ❤️ BloodBondhu Assistant-এ তোমাকে স্বাগতম! আমি তোমাকে রক্তদাতা খুঁজে পেতে, Donation Request তৈরি করতে এবং BloodBondhu ব্যবহার করতে সাহায্য করতে পারি। কীভাবে সাহায্য করতে পারি?`
      : "হ্যালো! ❤️ BloodBondhu Assistant-এ তোমাকে স্বাগতম! আমি তোমাকে রক্তদাতা খুঁজে পেতে, Donation Request তৈরি করতে এবং BloodBondhu ব্যবহার করতে সাহায্য করতে পারি। কীভাবে সাহায্য করতে পারি?";

    await typeMessage(welcome);
  };

  const sendMessage = async (messageText = input) => {
    const message = messageText.trim();

    if (
      !message ||
      loading ||
      isTypingMessage ||
      typingRef.current ||
      !chatReady
    ) {
      return;
    }

    const newMessages = [
      ...messages,
      { role: "user", content: message },
    ];

    setMessages(newMessages);
    setInput("");
    setShowEmojiPicker(false);
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/chatbot`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: newMessages
            .filter((item) => item.content)
            .slice(-12)
            .map((item) => ({
              role: item.role,
              content: item.content,
            })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "AI response failed");
      }

      setLoading(false);
      await typeMessage(data.reply);
    } catch (error) {
      console.error("Chatbot Error:", error);
      setLoading(false);

      await typeMessage(
        "দুঃখিত! এই মুহূর্তে উত্তর দিতে সমস্যা হচ্ছে। একটু পরে আবার চেষ্টা করো। ❤️"
      );
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  const addEmoji = (emoji) => {
    setInput((previous) => previous + emoji);
    setShowEmojiPicker(false);
    inputRef.current?.focus();
  };

  const avatarStyle = {
    width: "32px",
    height: "32px",
    minWidth: "32px",
    maxWidth: "32px",
    flex: "0 0 32px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "1px solid rgba(103,232,249,0.35)",
    background: "#1c2942",
    display: "block",
  };

  const messageRowStyle = {
    display: "flex",
    width: "100%",
    minWidth: 0,
    alignItems: "flex-end",
    gap: "8px",
    marginBottom: "13px",
    boxSizing: "border-box",
  };

  const bubbleStyle = {
    display: "block",
    width: "fit-content",
    minWidth: 0,
    maxWidth: "calc(100% - 42px)",
    boxSizing: "border-box",
    padding: "9px 12px",
    borderRadius: "16px",
    fontSize: "12px",
    lineHeight: 1.8,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    wordBreak: "break-word",
    flex: "0 1 auto",
    color: "#f8fafc",
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={openChatbot}
          disabled={!chatReady}
          aria-label="Open BloodBondhu Assistant"
          className="fixed bottom-6 right-5 z-[99999] flex h-14 w-14 items-center justify-center rounded-full border border-blue-300/40 bg-gradient-to-br from-blue-500 to-blue-700 shadow-[0_0_25px_rgba(37,99,235,0.55)] transition duration-300 hover:scale-110 hover:shadow-[0_0_35px_rgba(37,99,235,0.75)] disabled:opacity-40"
        >
          <BotLogo size={52} />

          <span className="absolute right-1 top-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-400 shadow-[0_0_10px_#34d399]" />
        </button>
      )}

      {isOpen && (
        <div
          ref={panelRef}
          className="fixed bottom-4 right-4 z-[99999] flex flex-col overflow-hidden rounded-[22px] border border-white/10 bg-[#0b1224] shadow-[0_20px_70px_rgba(0,0,0,0.45)]"
          style={{
            width: "min(355px, calc(100vw - 24px))",
            height: "min(540px, calc(100dvh - 32px))",
            minHeight: 0,
            boxSizing: "border-box",
          }}
        >
          {/* Header */}
          <div className="relative z-20 flex shrink-0 items-center justify-between border-b border-white/10 bg-gradient-to-r from-[#111d3c] via-[#172b53] to-[#242052] px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <BotLogo size={39} />

              <div className="min-w-0">
                <h2 className="truncate text-[14px] font-bold tracking-wide text-white">
                  BloodBondhu Assistant
                </h2>

                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-cyan-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  AI Assistant · Online
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setShowEmojiPicker(false);
              }}
              aria-label="Minimize chat"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xl text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              −
            </button>
          </div>

          {/* Messages Area */}
          <div
            className="relative flex-1 overflow-x-hidden overflow-y-auto bg-[radial-gradient(ellipse_at_top,_#18294a_0%,_#0b1224_55%,_#080e1b_100%)]"
            style={{
              minWidth: 0,
              minHeight: 0,
              width: "100%",
              padding: "14px 12px",
              boxSizing: "border-box",
            }}
          >
            <div className="mb-5 flex flex-col items-center text-center">
              <BotLogo size={45} />

              <h3 className="mt-2 text-xs font-bold text-slate-100">
                BloodBondhu AI
              </h3>

              <p className="mt-1 text-[10px] text-slate-400">
                Your intelligent blood donation assistant
              </p>

              <span className="mt-2 rounded-full border border-cyan-300/15 bg-cyan-300/5 px-3 py-1 text-[9px] tracking-wider text-cyan-200">
                PRIVATE CONVERSATION
              </span>
            </div>

            {messages.map((message, index) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={index}
                  style={{
                    ...messageRowStyle,
                    justifyContent: isUser ? "flex-end" : "flex-start",
                  }}
                >
                  {!isUser && (
                    <div style={{ flex: "0 0 32px", width: "32px" }}>
                      <BotLogo size={29} />
                    </div>
                  )}

                  <div
                    style={{
                      ...bubbleStyle,
                      background: isUser
                        ? "linear-gradient(135deg,#0879db,#1554c0)"
                        : "linear-gradient(135deg,#263252,#282344)",
                      border: isUser
                        ? "1px solid rgba(103,232,249,0.25)"
                        : "1px solid rgba(196,181,253,0.18)",
                      borderBottomRightRadius: isUser ? "5px" : "16px",
                      borderBottomLeftRadius: isUser ? "16px" : "5px",
                      boxShadow: "0 5px 15px rgba(0,0,0,0.16)",
                    }}
                  >
                    {message.content}

                    {!isUser &&
                      index === messages.length - 1 &&
                      isTypingMessage && (
                        <span className="ml-1 inline-block h-3 w-1 animate-pulse rounded-full bg-cyan-300" />
                      )}
                  </div>

                  {isUser && (
                    <img
                      src={userAvatar || GUEST_AVATAR}
                      alt={isGuest ? "Guest customer" : "Your profile"}
                      referrerPolicy="no-referrer"
                      onError={(event) => {
                        if (event.currentTarget.src !== GUEST_AVATAR) {
                          event.currentTarget.src = GUEST_AVATAR;
                        }
                      }}
                      style={avatarStyle}
                    />
                  )}
                </div>
              );
            })}

            {(loading || isTyping) && (
              <div
                style={{
                  ...messageRowStyle,
                  justifyContent: "flex-start",
                }}
              >
                <BotLogo size={29} />

                <div className="flex items-center gap-1.5 rounded-2xl border border-violet-300/15 bg-[#263252] px-4 py-3">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-300 [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-300 [animation-delay:300ms]" />
                </div>
              </div>
            )}

            {messages.length === 1 &&
              !loading &&
              !isTyping &&
              !isTypingMessage && (
                <div className="my-4 space-y-2">
                  <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Suggested questions
                  </p>

                  {QUICK_QUESTIONS.map((question) => (
                    <button
                      key={question.text}
                      type="button"
                      onClick={() => sendMessage(question.text)}
                      disabled={loading || isTypingMessage}
                      className="flex min-h-10 w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-[11px] text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-300/[0.07] disabled:opacity-50"
                    >
                      <span className="text-sm">{question.icon}</span>
                      <span className="min-w-0 flex-1">{question.text}</span>
                      <span className="text-cyan-300">›</span>
                    </button>
                  ))}
                </div>
              )}

            <div
              ref={messagesEndRef}
              style={{ height: "1px", width: "100%" }}
            />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="relative z-20 m-0 flex w-full shrink-0 items-center gap-2 border-t border-white/10 bg-[#111a2e] p-3"
            style={{ minHeight: "68px", boxSizing: "border-box" }}
          >
            <div
              className="flex h-[46px] min-w-0 flex-1 items-center rounded-full border border-white/10 bg-[#1c2942] transition focus-within:border-cyan-400/60"
              style={{
                paddingLeft: "16px",
                paddingRight: "5px",
                boxSizing: "border-box",
              }}
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Type your question..."
                disabled={loading || isTypingMessage || isTyping}
                className="!m-0 !h-full !w-full !min-w-0 !flex-1 !border-0 !bg-transparent !p-0 !text-[12px] !text-white !outline-none !ring-0 placeholder:!text-slate-500"
                style={{ boxSizing: "border-box" }}
              />

              <div className="relative ml-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setShowEmojiPicker((previous) => !previous)
                  }
                  disabled={loading || isTypingMessage || isTyping}
                  aria-label="Open emoji picker"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-slate-400 transition hover:bg-white/10 hover:text-cyan-300"
                >
                  ☺
                </button>

                {showEmojiPicker && (
                  <div className="absolute bottom-11 right-0 z-[100000] grid w-[220px] grid-cols-6 gap-1 rounded-2xl border border-white/10 bg-[#17243c] p-3 shadow-2xl">
                    {EMOJIS.map((emoji, index) => (
                      <button
                        key={`${emoji}-${index}`}
                        type="button"
                        onClick={() => addEmoji(emoji)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-lg transition hover:bg-white/10"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={
                !input.trim() || loading || isTypingMessage || isTyping
              }
              aria-label="Send message"
              className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-gradient-to-br from-[#168de5] to-[#5651cf] text-lg text-white shadow-lg transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ➤
            </button>
          </form>

          {/* Footer */}
          <div className="relative z-20 w-full shrink-0 border-t border-white/5 bg-[#0d172a] py-2 text-center">
            <p className="text-[9px] font-medium tracking-[1.5px] text-slate-500">
              POWERED BY BLOODBONDHU{" "}
              <span className="text-pink-400">♥</span>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
