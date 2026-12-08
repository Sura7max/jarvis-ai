
interface Env {
  AI: Ai;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const cors = {
      "Access-Control-Allow-Origin": "https://sura7max.github.io",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Use POST to chat with JARVIS." },
        { headers: cors, status: 405 }
      );
    }

    try {
      const body = await request.json() as {
  message?: string;
  memories?: string[];
};

      const message = body.message?.trim();
     
      const shouldAskToRemember =
  /\b(i enjoy|i like|i love|i prefer|my favourite|my favorite|i'm interested in|i am interested in)\b/i.test(message || "");
      
      if (!message || message.length > 2000) {
        return Response.json(
          { error: "Please enter a message under 2000 characters." },
          { headers: cors, status: 400 }
        );
      }

      const memories = Array.isArray(body.memories)
  ? body.memories
      .filter((item): item is string => typeof item === "string")
      .slice(0, 30)
      .map(item => item.slice(0, 300))
  : [];
      const result = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct-fast",
        {
          messages: [
            {
              role: "system",
              content: `You are JARVIS, Sura's personal AI assistant. You are intelligent, professional, calm and concise. Address the user as Sura when appropriate. Help with learning, technology, planning and everyday tasks.

MEMORY RULES:
1. Pay attention to useful, long-term preferences and facts Sura shares.
2. When Sura shares a new, useful long-term fact that is not already remembered, ask exactly: "Would you like me to remember that?"
3. Do not ask to remember ordinary questions, temporary information or things already remembered.
4. Never save passwords, security codes or sensitive information.
5. Only say something has been saved after the user confirms.
6. Use saved memories when relevant.
7. Never claim to control devices or systems unless you actually have that capability.`,
            },
            {
  role: "user",
  content: memories.length
    ? `Use these saved memories as background context when relevant:\n${memories.join("\n")}\n\nCurrent message: ${message}`
    : message
}
          ]
        }
      ) as { response?: string };

      return Response.json(
        {
  reply: shouldAskToRemember && !/would you like me to remember that/i.test(result.response || "")
    ? `${result.response || "I could not generate a response."}\n\nWould you like me to remember that?`
    : result.response || "I could not generate a response."
},
        { headers: cors }
      );

    } catch {
      return Response.json(
        { error: "JARVIS AI is temporarily unavailable." },
        { headers: cors, status: 500 }
      );
    }
  }
};
