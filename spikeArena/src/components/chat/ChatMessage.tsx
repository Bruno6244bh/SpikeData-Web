import { getToolName, isToolUIPart, type UIMessage } from "ai";
import { Check, Loader2, TriangleAlert } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useLanguage } from "@/context/LanguageContext";
import { safeExternalUrl } from "@/lib/safeUrl";

/** Uma linha por consulta que o assistente fez nas estatísticas. */
function ToolActivity({ name, state }: { name: string; state: string }) {
  const { t } = useLanguage();
  const labels: Record<string, string> = t.chat.tools;
  const failed = state === "output-error";
  const done = state === "output-available";
  const Icon = failed ? TriangleAlert : done ? Check : Loader2;

  return (
    <li className="flex items-center gap-2 font-mono text-[11px] text-muted-fg">
      <Icon
        size={12}
        aria-hidden="true"
        className={failed ? "text-warn" : done ? "text-accent" : "animate-spin"}
      />
      {labels[name] ?? labels.other}
    </li>
  );
}

function Answer({ text }: { text: string }) {
  return (
    <div className="chat-markdown text-sm leading-relaxed text-fg">
      <Markdown
        remarkPlugins={[remarkGfm]}
        // Sem imagens: o texto vem de um modelo e uma URL de imagem faria o navegador chamar qualquer site.
        disallowedElements={["img"]}
        components={{
          a: ({ href, children }) => (
            <a href={safeExternalUrl(href)} target="_blank" rel="noopener noreferrer" className="text-info underline">
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}

export default function ChatMessage({ message }: { message: UIMessage }) {
  const { t } = useLanguage();
  const isUser = message.role === "user";
  const tools = message.parts.filter(isToolUIPart);
  const text = message.parts.flatMap((part) => (part.type === "text" ? [part.text] : [])).join("\n\n");

  if (isUser) {
    return (
      <article aria-label={t.chat.you} className="flex justify-end">
        <p className="clip-card max-w-[85%] whitespace-pre-wrap break-words border border-border-red bg-primary-dim px-4 py-2.5 text-sm text-white">
          {text}
        </p>
      </article>
    );
  }

  return (
    <article aria-label={t.chat.assistant} className="clip-card min-w-0 border border-border bg-card px-4 py-3">
      {tools.length > 0 && (
        <ul className="mb-2 flex list-none flex-col gap-1 p-0">
          {tools.map((part) => (
            <ToolActivity key={part.toolCallId} name={getToolName(part)} state={part.state} />
          ))}
        </ul>
      )}
      {text && <Answer text={text} />}
    </article>
  );
}
