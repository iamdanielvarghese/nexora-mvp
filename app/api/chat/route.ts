import { convertToModelMessages, streamText, type UIMessage } from 'ai';
import { google } from '@ai-sdk/google';

import { AC_SYSTEM_PROMPT, FAN_SYSTEM_PROMPT } from '@/lib/prompt';
import type { Appliance } from '@/types';

/** Default fast model; override with GOOGLE_GENERATIVE_AI_MODEL (e.g. gemini-3-flash-preview). */
const GEMINI_MODEL =
  process.env.GOOGLE_GENERATIVE_AI_MODEL?.trim() || 'gemini-2.5-flash';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
      return new Response(
        JSON.stringify({ error: 'Missing GOOGLE_GENERATIVE_AI_API_KEY' }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    const body = (await req.json()) as { messages?: UIMessage[]; appliance?: Appliance };
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const appliance = body.appliance;

    const app = appliance === 'fan' ? 'fan' : 'ac';
    const systemPrompt = app === 'ac' ? AC_SYSTEM_PROMPT : FAN_SYSTEM_PROMPT;

    const result = streamText({
      model: google(GEMINI_MODEL),
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
    });

    // DefaultChatTransport expects UI message stream format (SSE JSON).
    return result.toUIMessageStreamResponse();
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'Chat API error', message: (error as Error)?.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
}
