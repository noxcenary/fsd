"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

const SUGGESTIONS = [
  "How do I get verified?",
  "I was rejected — what now?",
  "How do I claim a resource?",
  "What documents do I need?",
];

function ChatIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H9.9l-4.1 3.4A1 1 0 0 1 4 18.6V5.5Z"
        fill="currentColor"
        opacity=".16"
      />
      <path
        d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H9.9l-4.1 3.4A1 1 0 0 1 4 18.6V5.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M12 6.6l.85 2.05L14.9 9.5l-2.05.85L12 12.4l-.85-2.05L9.1 9.5l2.05-.85L12 6.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 11.2 19 4.6a.7.7 0 0 1 .93.93L13.3 19.5a.7.7 0 0 1-1.3-.12l-1.35-4.9-4.9-1.35a.7.7 0 0 1-.12-1.3Z" fill="currentColor" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4h-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const fabRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, []);

  useEffect(() => {
    if (open) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [open, scrollToBottom]);

  useEffect(scrollToBottom, [messages, busy, scrollToBottom]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        fabRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function send(raw) {
    const text = (raw ?? input).trim();
    if (!text || busy) return;

    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setError("");
    setBusy(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.slice(-8).map(({ role, content }) => ({ role, content })),
        }),
      });

      let data = {};
      try {
        data = await response.json();
      } catch {}

      if (!response.ok) {
        throw new Error(data.error || "The assistant is unavailable right now. Please try again.");
      }

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.reply,
          links: Array.isArray(data.links) ? data.links : [],
          source: data.source,
        },
      ]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function onKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  function reset() {
    setMessages([]);
    setError("");
    setInput("");
    inputRef.current?.focus();
  }

  return (
    <>
      {!open && (
        <button
          ref={fabRef}
          type="button"
          className="chat-fab"
          onClick={() => setOpen(true)}
          aria-label="Open the ReSource assistant"
          aria-expanded={false}
        >
          <span className="chat-fab-icon">
            <ChatIcon size={22} />
          </span>
          <span className="chat-fab-label">Ask ReSource</span>
        </button>
      )}

      {open && (
        <section className="chat-panel" role="dialog" aria-label="ReSource assistant" aria-modal="false">
          <header className="chat-head">
            <span className="chat-head-mark" aria-hidden="true">
              <ChatIcon size={19} />
            </span>
            <div className="chat-head-text">
              <strong>Ask ReSource</strong>
              <span>Assistant · beta</span>
            </div>
            <div className="chat-head-actions">
              <button type="button" onClick={reset} aria-label="Start a new chat" title="New chat">
                <ResetIcon />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" title="Close">
                <CloseIcon />
              </button>
            </div>
          </header>

          <div className="chat-body" ref={scrollRef} aria-live="polite">
            {messages.length === 0 && (
              <div className="chat-intro">
                <span className="chat-intro-mark" aria-hidden="true">
                  <ChatIcon size={26} />
                </span>
                <h2>How can I help?</h2>
                <p>I can explain verification, rejections, requests and resources.</p>
                <div className="chat-suggestions">
                  {SUGGESTIONS.map((suggestion) => (
                    <button key={suggestion} type="button" onClick={() => send(suggestion)}>
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`chat-msg ${message.role === "user" ? "chat-msg-user" : "chat-msg-bot"}`}
              >
                <div className="chat-bubble">
                  {message.content.split("\n").map((line, lineIndex) => (
                    <p key={lineIndex}>{line || "\u00a0"}</p>
                  ))}
                  {message.links?.length > 0 && (
                    <div className="chat-links">
                      {message.links.map((link) => (
                        <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                {message.role === "assistant" && message.source === "faq" && (
                  <span className="chat-meta">Saved answer</span>
                )}
              </div>
            ))}

            {busy && (
              <div className="chat-msg chat-msg-bot">
                <div className="chat-bubble chat-typing" aria-label="Assistant is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {error && <p className="chat-error">{error}</p>}
          </div>

          <form
            className="chat-composer"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask about verification or requests"
              maxLength={1000}
              aria-label="Your question"
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send message">
              <SendIcon />
            </button>
          </form>
          <p className="chat-foot">Answers can be incomplete. Check the Verification page for requirements.</p>
        </section>
      )}
    </>
  );
}
