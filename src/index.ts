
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
      };

      const message = body.message?.trim();

      if (!message || message.length > 2000) {
        return Response.json(
          { error: "Please enter a message under 2000 characters." },
          { headers: cors, status: 400 }
        );
      }

      const result = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct-fast",
        {
          messages: [
            {
              role: "system",
              content: "You are JARVIS, Sura's personal AI assistant. You are intelligent, professional, calm, confident and concise. Address the user as Sura when appropriate. Help with learning, technology, planning and everyday tasks. Never claim to control devices or systems unless you actually have that capability."
            },
            {
              role: "user",
              content: message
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
