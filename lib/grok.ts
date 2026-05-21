import OpenAI from "openai";

let _grok: OpenAI | null = null;

export function getGrokClient(): OpenAI {
  if (!_grok) {
    _grok = new OpenAI({
      apiKey: process.env.XAI_API_KEY!,
      baseURL: "https://api.x.ai/v1",
      timeout: 360000,
    });
  }
  return _grok;
}

export const GROK_MODEL = process.env.GROK_MODEL || "grok-4";
export const GROK_EVAL_MODEL = process.env.GROK_EVAL_MODEL || GROK_MODEL;
