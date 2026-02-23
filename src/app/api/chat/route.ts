import { NextRequest, NextResponse } from "next/server";
import { chat, AgentMessage } from "@/lib/claude";
import { z } from "zod";

const RequestSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ),
  system: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, system } = RequestSchema.parse(body);

    const response = await chat(messages as AgentMessage[], { system });

    const textBlock = response.content.find((b) => b.type === "text");

    return NextResponse.json({
      message: textBlock?.text ?? "",
      usage: response.usage,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    console.error("Chat API error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
