/**
 * Grok model pricing per 1 million tokens (in USD).
 */
export const GROK_PRICING: Record<string, { input: number; output: number }> = {
  "grok-4": { input: 3.0, output: 15.0 },
  "grok-3": { input: 3.0, output: 15.0 },
  "grok-3-mini": { input: 0.3, output: 0.5 },
  "grok-2": { input: 2.0, output: 10.0 },
};

export function estimateCost(
  model: string,
  promptTokens: number,
  completionTokens: number
): number {
  const pricing = GROK_PRICING[model] || GROK_PRICING["grok-4"];
  const inputCost = (promptTokens / 1_000_000) * pricing.input;
  const outputCost = (completionTokens / 1_000_000) * pricing.output;
  return Math.round((inputCost + outputCost) * 1_000_000) / 1_000_000; // 6 decimal places
}
