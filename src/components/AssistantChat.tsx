"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { BsChatDotsFill, BsSendFill, BsXLg } from "react-icons/bs";

type Message = {
  id: number;
  role: "assistant" | "user";
  content: string;
};

type Props = {
  isAuthenticated: boolean;
};

const welcomeMessage: Message = {
  id: 0,
  role: "assistant",
  content:
    "Olá! Eu sou a Aurora, sua assistente nutricional. 💜 Como posso ajudar você hoje?",
};

const suggestedMessages = [
  "Me sugira um lanche saudável.",
  "Como posso atingir minha meta de proteína?",
  "Me ajude a acompanhar minha meta de água.",
];

function getResponseText(data: unknown): string | null {
  if (typeof data === "string") return data;
  if (!data || typeof data !== "object") return null;

  const response = data as Record<string, unknown>;
  for (const key of ["text", "answer", "response", "message"]) {
    if (typeof response[key] === "string") return response[key] as string;
  }

  const firstText = Object.values(response).find(
    (value): value is string => typeof value === "string",
  );
  return firstText ?? null;
}

export function AssistantChat({ isAuthenticated }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open, sending]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  async function sendMessage(messageText: string) {
    const text = messageText.trim();
    if (!text || sending || !isAuthenticated) return;
    const typingStartedAt = Date.now();

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: text,
    };
    const conversation = [...messages, userMessage];
    setMessages(conversation);
    setInput("");
    setError("");
    setSending(true);

    const history = conversation
      .map(
        (message) =>
          `${message.role === "user" ? "Usuário" : "Aurora"}: ${message.content}`,
      )
      .join("\n\n");

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: history }),
      });

      const responseBody = await response.text();
      let data: unknown = responseBody;
      try {
        data = JSON.parse(responseBody);
      } catch {
        // Keep a plain text response if the endpoint returns one.
      }

      if (!response.ok) {
        const body =
          data && typeof data === "object"
            ? (data as Record<string, unknown>)
            : {};
        if (response.status === 401) {
          throw new Error("Sua sessão expirou. Entre novamente para conversar.");
        }
        throw new Error(
          (typeof body.error === "string" && body.error) ||
            "Não consegui responder agora. Tente novamente.",
        );
      }

      const answer = getResponseText(data);
      if (!answer) throw new Error("A Aurora não retornou uma resposta válida.");

      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "assistant", content: answer },
      ]);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Não consegui responder agora. Tente novamente.",
      );
    } finally {
      const typingDuration = Date.now() - typingStartedAt;
      if (typingDuration < 500) {
        await new Promise((resolve) =>
          setTimeout(resolve, 500 - typingDuration),
        );
      }
      setSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <>
      <div className="fixed bottom-5 left-5 z-40 md:left-[240px] xl:left-[270px]">
        <motion.button
          type="button"
          onClick={() => setOpen(true)}
          className="relative grid size-14 place-items-center overflow-hidden rounded-full border border-white/45 bg-gradient-to-br from-brand via-fat to-pink-400 text-white transition hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
          aria-label="Conversar com Aurora, assistente nutricional"
          whileTap={{ scale: 0.94 }}
        >
          <motion.span
            className="pointer-events-none absolute -left-1/2 top-[-30%] z-20 h-[160%] w-1/3 rotate-[25deg] bg-gradient-to-r from-transparent via-white/75 to-transparent blur-[1px]"
            animate={{ x: [-12, 88], opacity: [0, 0.9, 0] }}
            transition={{
              duration: 0.9,
              repeat: Infinity,
              repeatDelay: 2.8,
              ease: "easeInOut",
            }}
            aria-hidden="true"
          />
          <BsChatDotsFill className="relative z-10" size={21} aria-hidden="true" />
        </motion.button>
      </div>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
          className="fixed inset-0 z-50 flex min-h-0 items-end justify-end overflow-hidden bg-overlay/35 backdrop-blur-[1px] md:p-5"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section
            className="flex h-[100dvh] min-h-0 w-full flex-col overflow-hidden bg-card shadow-2xl md:h-[min(680px,calc(100dvh-2.5rem))] md:max-w-[420px] md:rounded-2xl md:border md:border-line"
            role="dialog"
            aria-modal="true"
            aria-labelledby="assistant-title"
          >
            <header className="flex items-center justify-between border-b border-line bg-brand-soft/50 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-brand via-fat to-pink-400 text-white shadow-sm shadow-brand/20">
                  <BsChatDotsFill aria-hidden="true" />
                </div>
                <div>
                  <h2 id="assistant-title" className="m-0 text-sm font-black">
                    Aurora
                  </h2>
                  <p className="m-0 mt-0.5 text-[11px] text-muted">
                    Sua assistente nutricional
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-card hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                onClick={() => setOpen(false)}
                aria-label="Fechar conversa"
              >
                <BsXLg size={14} aria-hidden="true" />
              </button>
            </header>

            {!isAuthenticated ? (
              <div className="grid flex-1 content-center justify-items-center px-7 text-center">
                <div className="grid size-14 place-items-center rounded-full bg-brand-soft text-xl text-brand-dark">
                  <BsChatDotsFill aria-hidden="true" />
                </div>
                <h3 className="mb-1 mt-4 text-base font-black text-ink">
                  Entre para conversar com Aurora
                </h3>
                <p className="mb-4 mt-1 max-w-[280px] text-sm leading-relaxed text-muted">
                  A assistente usa seu perfil nutricional para personalizar as
                  respostas.
                </p>
                <Link
                  href="/auth"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-dark px-5 text-sm font-extrabold text-white transition hover:bg-brand"
                >
                  Entrar ou criar conta
                </Link>
              </div>
            ) : (
              <>
                <div
                  ref={listRef}
                  className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-5"
                  role="log"
                  aria-label="Conversa com Aurora"
                  aria-live="polite"
                >
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <p
                        className={`m-0 max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                          message.role === "user"
                            ? "rounded-br-md bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-700 text-white"
                            : "rounded-bl-md border border-brand/20 bg-gradient-to-br from-brand-soft/70 via-pink-50 to-card text-ink"
                        }`}
                      >
                        {message.content}
                      </p>
                    </div>
                  ))}
                  {messages.length === 1 && !sending && (
                    <div className="mt-4 grid gap-2">
                      <p className="m-0 text-[11px] font-bold text-muted">
                        Sugestões para começar
                      </p>
                      {suggestedMessages.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => void sendMessage(suggestion)}
                          className="relative z-10 min-h-11 w-fit max-w-full touch-manipulation rounded-full border border-brand/20 bg-gradient-to-r from-brand-soft/70 via-pink-50 to-card px-3.5 py-2 text-left text-xs font-semibold text-brand-dark transition hover:border-brand/40 hover:shadow-sm disabled:opacity-50"
                          disabled={sending}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                  {sending && (
                    <div className="flex justify-start" aria-label="Aurora está respondendo">
                      <p className="m-0 flex items-center gap-2 rounded-2xl rounded-bl-md border border-brand/20 bg-gradient-to-br from-brand-soft/70 via-pink-50 to-card px-4 py-3 text-sm font-medium text-brand-dark">
                        <span className="flex items-center gap-1" aria-hidden="true">
                          <span className="size-1.5 animate-bounce rounded-full bg-brand" />
                          <span className="size-1.5 animate-bounce rounded-full bg-fat [animation-delay:120ms]" />
                          <span className="size-1.5 animate-bounce rounded-full bg-pink-400 [animation-delay:240ms]" />
                        </span>
                        Aurora está digitando...
                      </p>
                    </div>
                  )}
                </div>

                <form
                  className="border-t border-line bg-card p-3"
                  onSubmit={handleSubmit}
                >
                  {error && (
                    <p role="alert" className="mb-2 mt-0 text-xs text-error">
                      {error}
                    </p>
                  )}
                  <div className="flex items-end gap-2 rounded-2xl border border-border bg-surface p-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
                    <textarea
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          event.currentTarget.form?.requestSubmit();
                        }
                      }}
                      rows={1}
                      maxLength={2000}
                      placeholder="Escreva sua dúvida..."
                      className="max-h-32 min-h-10 flex-1 resize-y bg-transparent px-2 py-2 text-[14px] text-ink outline-none placeholder:text-muted md:text-sm"
                      aria-label="Mensagem para Aurora"
                      disabled={sending}
                    />
                    <button
                      type="submit"
                      disabled={sending || !input.trim()}
                      className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand via-fat to-pink-400 text-white shadow-sm shadow-brand/20 transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-45"
                      aria-label="Enviar mensagem"
                    >
                      <BsSendFill size={15} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mb-0 mt-2 text-center text-[10px] text-muted">
                    Aurora pode cometer erros. Para decisões de saúde, procure
                    um profissional.
                  </p>
                </form>
              </>
            )}
          </section>
          </div>,
          document.body,
        )}
    </>
  );
}
