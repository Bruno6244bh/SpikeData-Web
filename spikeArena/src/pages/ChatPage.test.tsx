import { fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import ChatPage from "@/pages/ChatPage";
import { createWrapper } from "@/test/render";
import { server } from "@/test/server";

function stream(...chunks: object[]) {
  const body = [...chunks.map((chunk) => JSON.stringify(chunk)), "[DONE]"].map((line) => `data: ${line}\n\n`);
  return new HttpResponse(body.join(""), {
    headers: { "Content-Type": "text/event-stream", "x-vercel-ai-ui-message-stream": "v1" },
  });
}

const answer = (text: string) =>
  stream(
    { type: "start" },
    { type: "tool-input-available", toolCallId: "1", toolName: "find_players", input: { name: "TenZ" } },
    { type: "tool-output-available", toolCallId: "1", output: {} },
    { type: "text-start", id: "t" },
    { type: "text-delta", id: "t", delta: text },
    { type: "text-end", id: "t" },
    { type: "finish" },
  );

function ask(question: string) {
  fireEvent.change(screen.getByRole("textbox"), { target: { value: question } });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
}

describe("ChatPage", () => {
  it("envia a pergunta com a chave e mostra a consulta e a tabela da resposta", async () => {
    let sent: { key: string | null; body: unknown } | undefined;
    server.use(
      http.post("*/api/v1/chat", async ({ request }) => {
        sent = { key: request.headers.get("x-api-key"), body: await request.json() };
        return answer("| Player | ACS |\n|---|---|\n| TenZ | 239 |\n\n![x](https://evil.test/a.png)");
      }),
    );
    const { container } = render(<ChatPage />, { wrapper: createWrapper("/chat") });

    ask("Who is TenZ?");

    expect(await screen.findByRole("cell", { name: "TenZ" })).toBeTruthy();
    expect(screen.getByText("Searching players")).toBeTruthy();
    expect(container.querySelector("img")).toBeNull();
    expect(sent?.key).toBe("test-key");
    expect(JSON.stringify(sent?.body)).toContain("Who is TenZ?");
  });

  it("explica o limite de uso e permite tentar de novo", async () => {
    let requests = 0;
    server.use(
      http.post("*/api/v1/chat", () => {
        requests += 1;
        return requests === 1
          ? HttpResponse.json({ detail: "chat_rate_limited" }, { status: 429 })
          : answer("Done");
      }),
    );
    render(<ChatPage />, { wrapper: createWrapper("/chat") });

    ask("hello");

    expect((await screen.findByRole("alert")).textContent).toContain("Too many questions");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Done")).toBeTruthy();
  });

  it("traduz o código de erro enviado dentro do stream", async () => {
    server.use(
      http.post("*/api/v1/chat", () => stream({ type: "start" }, { type: "error", errorText: "chat_too_complex" })),
    );
    render(<ChatPage />, { wrapper: createWrapper("/chat") });

    ask("everything");

    expect((await screen.findByRole("alert")).textContent).toContain("too many lookups");
  });
});
