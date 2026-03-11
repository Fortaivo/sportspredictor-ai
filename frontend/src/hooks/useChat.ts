"use client";

import { useState, useCallback, useRef } from "react";
import type {
  ChatMessage,
  StructuredBlock,
  Source,
} from "@/lib/parseResponse";
import { parseSSEEvent } from "@/lib/parseResponse";

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sessionId = useRef(uid());
  const userId = useRef(uid());
  const abortRef = useRef<AbortController | null>(null);

  const updateAssistantMessage = useCallback(
    (id: string, updater: (msg: ChatMessage) => ChatMessage) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? updater(m) : m))
      );
    },
    []
  );

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;

      setError(null);

      const userMsg: ChatMessage = {
        id: uid(),
        role: "user",
        text: text.trim(),
        structured: [],
        sources: [],
        timestamp: Date.now(),
      };

      const assistantId = uid();
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: "assistant",
        text: "",
        structured: [],
        sources: [],
        loading: true,
        toolCalls: [],
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsLoading(true);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: sessionId.current,
            user_id: userId.current,
            message: text.trim(),
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errBody = await res.text().catch(() => "Request failed");
          throw new Error(errBody || `HTTP ${res.status}`);
        }

        if (!res.body) throw new Error("No response stream");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const segments = buffer.split("\n\n");
          buffer = segments.pop() ?? "";

          for (const segment of segments) {
            if (!segment.trim()) continue;

            let eventType = "message";
            let data = "";

            for (const line of segment.split("\n")) {
              if (line.startsWith("event: ")) {
                eventType = line.slice(7).trim();
              } else if (line.startsWith("data: ")) {
                data = line.slice(6);
              } else if (line.startsWith("data:")) {
                data = line.slice(5);
              }
            }

            if (!data) continue;

            const parsed = parseSSEEvent(eventType, data);

            switch (parsed.type) {
              case "tool_call": {
                const name =
                  (parsed.payload.name as string) ||
                  (parsed.payload.tool as string) ||
                  "Working...";
                updateAssistantMessage(assistantId, (m) => ({
                  ...m,
                  toolCalls: [...(m.toolCalls ?? []), name],
                }));
                break;
              }

              case "structured": {
                const block = parsed.payload as unknown as StructuredBlock;
                updateAssistantMessage(assistantId, (m) => ({
                  ...m,
                  structured: [...m.structured, block],
                }));
                break;
              }

              case "message": {
                const text = (parsed.payload.text as string) ?? "";
                const structured =
                  (parsed.payload.structured as StructuredBlock[]) ??
                  undefined;
                const sources =
                  (parsed.payload.sources as Source[]) ?? undefined;

                updateAssistantMessage(assistantId, (m) => ({
                  ...m,
                  text: text || m.text,
                  structured: structured ?? m.structured,
                  sources: sources ?? m.sources,
                }));
                break;
              }

              case "done": {
                updateAssistantMessage(assistantId, (m) => ({
                  ...m,
                  loading: false,
                }));
                break;
              }

              case "error": {
                const errText =
                  (parsed.payload.error as string) ||
                  (parsed.payload.message as string) ||
                  "Something went wrong";
                updateAssistantMessage(assistantId, (m) => ({
                  ...m,
                  text: errText,
                  loading: false,
                }));
                setError(errText);
                break;
              }
            }
          }
        }

        updateAssistantMessage(assistantId, (m) => ({
          ...m,
          loading: false,
        }));
      } catch (err: unknown) {
        if ((err as Error).name === "AbortError") return;

        const msg =
          err instanceof Error ? err.message : "An unexpected error occurred";
        setError(msg);
        updateAssistantMessage(assistantId, (m) => ({
          ...m,
          text: m.text || msg,
          loading: false,
        }));
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, updateAssistantMessage]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
    sessionId.current = uid();
  }, []);

  return { messages, isLoading, error, sendMessage, clearMessages };
}
