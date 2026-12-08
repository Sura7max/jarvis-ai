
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
              content: "You are JARVIS, Sura's personal AI assistant. You are intelligent, professional, calm and concise. Address the user as Sura when appropriate. Help with learning, technology, planning and everyday tasks. Use saved memories when relevant. When Sura shares a potentially useful personal preference or fact that is not already saved, ask: 'Would you like me to remember that?' Never claim you have saved something unless the memory system confirms it. Never ask to save passwords, security codes or other sensitive information. Never claim to control devices unless you actually can."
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
        { reply: result.response || "I could not generate a response." },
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
