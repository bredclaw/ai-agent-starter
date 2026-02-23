import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

export interface AgentMessage {
  role: "user" | "assistant";
  content: string;
}

export async function chat(
  messages: AgentMessage[],
  options?: {
    system?: string;
    model?: string;
    maxTokens?: number;
    tools?: Anthropic.Tool[];
  }
) {
  const response = await anthropic.messages.create({
    model: options?.model ?? "claude-sonnet-4-20250514",
    max_tokens: options?.maxTokens ?? 4096,
    system: options?.system,
    messages,
    tools: options?.tools,
  });

  return response;
}

// Simple single-turn completion
export async function complete(
  prompt: string,
  system?: string
): Promise<string> {
  const response = await chat([{ role: "user", content: prompt }], { system });
  const textBlock = response.content.find((b) => b.type === "text");
  return textBlock?.text ?? "";
}

// Agent loop: handles tool_use responses
export async function agentLoop(
  messages: AgentMessage[],
  options: {
    system?: string;
    model?: string;
    maxTokens?: number;
    tools: Anthropic.Tool[];
    executeTool: (name: string, input: Record<string, unknown>) => Promise<string>;
    maxIterations?: number;
  }
): Promise<string> {
  const maxIter = options.maxIterations ?? 10;
  let currentMessages = [...messages];

  for (let i = 0; i < maxIter; i++) {
    const response = await chat(currentMessages, options);

    if (response.stop_reason === "end_turn") {
      const textBlock = response.content.find((b) => b.type === "text");
      return textBlock?.text ?? "";
    }

    if (response.stop_reason === "tool_use") {
      const toolUse = response.content.find((b) => b.type === "tool_use");
      if (!toolUse || toolUse.type !== "tool_use") break;

      const result = await options.executeTool(
        toolUse.name,
        toolUse.input as Record<string, unknown>
      );

      currentMessages.push({ role: "assistant", content: JSON.stringify(response.content) });
      currentMessages.push({
        role: "user",
        content: JSON.stringify([
          { type: "tool_result", tool_use_id: toolUse.id, content: result },
        ]),
      });
    }
  }

  return "Max iterations reached";
}
