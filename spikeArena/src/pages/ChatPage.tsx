import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { CHAT_ENDPOINT } from "@/api/client";
import ChatMessage from "@/components/chat/ChatMessage";
import Button from "@/components/ui/Button";
import { useLanguage } from "@/context/LanguageContext";

/** Mesmo limite da API (CHAT_MAX_MESSAGE_CHARS). */
const MAX_CHARS = 1000;

const transport = new DefaultChatTransport({ api: CHAT_ENDPOINT.url, headers: CHAT_ENDPOINT.headers });

export default function ChatPage() {
  const { t } = useLanguage();
  const { messages, sendMessage, setMessages, regenerate, stop, status, error, clearError } = useChat({
    transport,
  });
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (messages.length) endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages, status]);

  const ask = (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    clearError();
    setInput("");
    void sendMessage({ text });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    ask(input);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      ask(input);
    }
  };

  // A API responde com um código (chat_...), dentro do JSON do erro HTTP ou do próprio stream.
  const errorCode = error?.message.match(/chat_[a-z_]+/)?.[0];
  const errors: Record<string, string> = t.chat.errors;
  const waiting = busy && messages.at(-1)?.role === "user";

  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wider text-white">{t.chat.title}</h1>
          <p className="text-sm text-muted-fg">{t.chat.subtitle}</p>
        </div>
        {messages.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void stop();
              clearError();
              setMessages([]);
            }}
          >
            {t.chat.newChat}
          </Button>
        )}
      </header>

      <section aria-live="polite" aria-busy={busy} className="flex min-h-[45vh] flex-col gap-3">
        {messages.length === 0 && (
          <ul className="m-auto flex w-full max-w-[520px] list-none flex-col gap-2 p-0">
            {t.chat.suggestions.map((suggestion) => (
              <li key={suggestion}>
                <button
                  type="button"
                  onClick={() => ask(suggestion)}
                  className="clip-card w-full cursor-pointer border border-border bg-card px-4 py-3 text-left text-sm text-fg-dim transition-colors hover:border-primary hover:text-white"
                >
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        )}

        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {waiting && <p className="font-mono text-xs text-muted-fg">{t.chat.thinking}</p>}

        {error && (
          <div role="alert" className="clip-card flex flex-wrap items-center justify-between gap-3 border border-border-red bg-card px-4 py-3">
            <p className="text-sm text-fg">{errors[errorCode ?? ""] ?? errors.chat_failed}</p>
            <Button variant="secondary" size="sm" onClick={() => void regenerate()}>
              {t.common.retry}
            </Button>
          </div>
        )}
        <div ref={endRef} />
      </section>

      <form onSubmit={handleSubmit} className="sticky bottom-0 flex flex-col gap-1 bg-background py-2">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={MAX_CHARS}
            rows={2}
            aria-label={t.chat.inputLabel}
            placeholder={t.chat.placeholder}
            className="min-w-0 flex-1 resize-none border border-border bg-card px-3 py-2 text-sm text-fg placeholder:text-muted-fg focus:border-primary"
          />
          {busy ? (
            <Button variant="secondary" size="lg" onClick={() => void stop()}>
              {t.chat.stop}
            </Button>
          ) : (
            <Button type="submit" size="lg" disabled={!input.trim()}>
              {t.chat.send}
            </Button>
          )}
        </div>
        <p className="text-[11px] text-muted-fg">{t.chat.disclaimer}</p>
      </form>
    </div>
  );
}
