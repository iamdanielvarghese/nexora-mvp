'use client';
import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { DefaultChatTransport } from 'ai';
import { useChat } from '@ai-sdk/react';
import type { Appliance } from '@/types';

interface ChatInterfaceProps {
  appliance: Appliance;
  onAuditComplete?: (appliance: Appliance, result: Record<string, unknown>) => void;
}

type ChatMessageLike = {
  id?: string;
  role?: string;
  content?: unknown;
  parts?: Array<{ type?: string; text?: unknown }>;
};

function extractTextFromMessage(message: ChatMessageLike | null | undefined): string {
  if (!message) return '';
  if (typeof message.content === 'string') return message.content;
  if (Array.isArray(message.parts)) {
    return message.parts
      .filter((p) => p?.type === 'text' && typeof p?.text === 'string')
      .map((p) => p.text as string)
      .join('');
  }
  return '';
}

/**
 * Models often append JSON after normal prose. Extract substring from first `{` to last `}`
 * and parse if it matches our audit shape.
 */
function tryParseEmbeddedAudit(text: string): {
  audit: Record<string, unknown>;
  narrativePrefix: string;
} | null {
  const trimmed = text.trim();
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start === -1 || end <= start) return null;

  const jsonSlice = trimmed.slice(start, end + 1);
  try {
    const parsed = JSON.parse(jsonSlice) as Record<string, unknown>;
    if (
      parsed &&
      (parsed.appliance === 'ac' || parsed.appliance === 'fan') &&
      Array.isArray(parsed.recommendations)
    ) {
      return {
        audit: parsed,
        narrativePrefix: trimmed.slice(0, start).trim(),
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function ChatInterface({ appliance, onAuditComplete }: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const chatId = appliance === 'ac' ? 'nexora-ac-chat' : 'nexora-fan-chat';
  /** Avoid calling onAuditComplete repeatedly for the same final message */
  const lastHandledAuditRef = useRef<string | null>(null);

  const { messages, sendMessage, status } = useChat({
    id: chatId,
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: { appliance },
    }),
  });

  const isLoading = status === 'submitted' || status === 'streaming';

  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!onAuditComplete || messages.length === 0) return;
    const last = messages[messages.length - 1] as ChatMessageLike;
    if (!last || last.role !== 'assistant') return;

    const text = extractTextFromMessage(last);
    const embedded = tryParseEmbeddedAudit(text);
    if (!embedded) return;

    const signature = `${last.id}:${embedded.audit.appliance}`;
    if (lastHandledAuditRef.current === signature) return;
    lastHandledAuditRef.current = signature;

    onAuditComplete(embedded.audit.appliance as Appliance, embedded.audit);
  }, [messages, onAuditComplete]);

  // (debug instrumentation removed)

  return (
    <div className="flex h-full flex-col rounded-xl border bg-white p-4 shadow-sm">
      <div className="mb-2 text-sm font-medium text-gray-700">
        Chat about your{' '}
        <span className="font-semibold">
          {appliance === 'ac' ? 'Air Conditioner' : 'Ceiling Fan'}
        </span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-lg bg-gray-50 p-3">
        {messages.length === 0 && (
          <div className="text-center text-sm text-gray-500">
            Start the conversation by telling me about your{' '}
            {appliance === 'ac' ? 'AC usage.' : 'fan usage.'}
          </div>
        )}

        {messages.map((message) => {
          const isUser = message.role === 'user';
          const rawText = extractTextFromMessage(message);

          if (!isUser) {
            const embedded = tryParseEmbeddedAudit(rawText);
            if (embedded) {
              const display =
                embedded.narrativePrefix ||
                'Energy audit is complete. Open Graphs and Recommendations to see your results.';
              return (
                <div
                  key={message.id}
                  className="flex justify-start"
                >
                  <div className="max-w-[80%] rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 shadow-md rounded-bl-md">
                    {display}
                  </div>
                </div>
              );
            }
          }

          return (
            <div
              key={message.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-md ${
                  isUser
                    ? 'bg-blue-600 text-white rounded-br-md'
                    : 'bg-white border border-gray-200 text-gray-900 rounded-bl-md'
                }`}
              >
                {rawText}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
            AI is typing...
          </div>
        )}

        <div ref={endOfMessagesRef} />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!input.trim() || isLoading) return;

          void sendMessage({ text: input });
          setInput('');
        }}
        className="mt-3 flex items-center gap-2"
      >
        <input
          className="flex-1 rounded-full border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 shadow-sm outline-none ring-blue-500 focus:ring-2 placeholder:text-gray-400"
          placeholder={
            appliance === 'ac'
              ? 'Describe your AC usage...'
              : 'Describe your fan usage...'
          }
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="inline-flex items-center justify-center rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
