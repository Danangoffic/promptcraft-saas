import { getGrokClient } from "@/lib/grok";
import { estimateCost } from "@/lib/grok-pricing";
import { aiUsageRepository } from "@/lib/db/ai-usage";
import type { ChatCompletionCreateParamsNonStreaming } from "openai/resources/chat/completions";

interface TrackingContext {
  jobId?: string | null;
}

/**
 * Wrapper around grok.chat.completions.create that logs usage to ai_usage_logs.
 */
export async function grokChatWithTracking(
  params: ChatCompletionCreateParamsNonStreaming,
  context: TrackingContext = {}
) {
  const completion = await getGrokClient().chat.completions.create(params);

  // Extract usage from response
  const usage = completion.usage;
  if (usage) {
    const promptTokens = usage.prompt_tokens || 0;
    const completionTokens = usage.completion_tokens || 0;
    const totalTokens = usage.total_tokens || promptTokens + completionTokens;
    const cost = estimateCost(params.model, promptTokens, completionTokens);

    // Fire and forget — don't block on logging
    aiUsageRepository
      .log({
        provider: "xai",
        model: params.model,
        jobId: context.jobId || null,
        promptTokens,
        completionTokens,
        totalTokens,
        estimatedCost: cost,
      })
      .catch((err) => console.error("Failed to log AI usage:", err));
  }

  return completion;
}
