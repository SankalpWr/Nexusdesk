import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

async function* streamMessage(messages: ChatMessage[]) {
  const apiKey = process.env.AI_API_KEY;
  const endpoint = process.env.AI_API_URL ?? "https://api.openai.com/v1/chat/completions";
  if (!apiKey) throw new Error("AI_API_KEY is not configured");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: process.env.AI_MODEL ?? "gpt-4o-mini", messages, stream: true }),
  });
  if (!response.ok || !response.body) throw new Error(`AI provider returned ${response.status}`);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
    for (const line of buffer.split("\n")) {
      if (!line.startsWith("data: ") || line === "data: [DONE]") continue;
      try {
        const content = JSON.parse(line.slice(6)).choices?.[0]?.delta?.content;
        if (typeof content === "string") yield content;
      } catch {
        // Ignore incomplete or provider-specific SSE frames.
      }
    }
    buffer = buffer.includes("\n") ? buffer.slice(buffer.lastIndexOf("\n") + 1) : buffer;
    if (done) break;
  }
}
export const planRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ conversationId: z.string().uuid(), request: z.string().min(1).max(8000) }),
  )
  .handler(async function* ({ data, context }) {
    const { data: thread, error: threadError } = await context.supabase
      .from("conversations")
      .select("id,organization_id")
      .eq("id", data.conversationId)
      .eq("user_id", context.userId)
      .single();
    if (threadError || !thread) throw new Error("Conversation not found");
    const { error: insertError } = await context.supabase.from("messages").insert({
      conversation_id: thread.id,
      role: "user",
      parts: [{ type: "text", text: data.request }],
    });
    if (insertError) throw new Error("Could not save request");
    const { data: history, error: historyError } = await context.supabase
      .from("messages")
      .select("role,parts")
      .eq("conversation_id", thread.id)
      .order("created_at");
    if (historyError) throw new Error("Could not load conversation");
    const messages = (history ?? []).map((row) => ({
      role: row.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: Array.isArray(row.parts)
        ? row.parts
            .map((p) => (p && typeof p === "object" && "text" in p ? String(p["text"]) : ""))
            .join("\n")
        : "",
    }));
    let text = "";
    try {
      const stream = streamMessage([
        {
          role: "system",
          content:
            "You are NexusDesk Supervisor. Produce a concise operational plan with evidence, tools, risk, required human approval, rollback and success criteria. Only use facts supplied by the user. You have NO access to live infrastructure. Clearly say proposed, not executed. All high-risk/destructive actions need approval. Never claim remediation occurred. This is an MVP with simulated operations.",
        },
        ...messages,
      ]);
      for await (const delta of stream) {
        text += delta;
        yield { text: delta };
      }
      const { error } = await context.supabase
        .from("messages")
        .insert({ conversation_id: thread.id, role: "assistant", parts: [{ type: "text", text }] });
      if (error) throw new Error("Response could not be saved");
    } catch (error) {
      yield {
        error: `AI planning is unavailable. Your request is saved; configure the AI provider and try again.`,
      };
    }
  });
