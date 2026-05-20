import { GROK_EVAL_MODEL } from "@/lib/grok";
import { grokChatWithTracking } from "@/lib/grok-tracked";

export interface ChallengeEvaluation {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  overall_assessment: string;
}

export async function evaluateChallengeSubmission(input: {
  challengeTitle: string;
  challengeDescription: string;
  basePrompt?: string | null;
  expectedLearning?: string | null;
  submittedPrompt: string;
}): Promise<ChallengeEvaluation> {
  const completion = await grokChatWithTracking({
    model: GROK_EVAL_MODEL,
    temperature: 0.3,
    messages: [
      {
        role: "system",
        content: `You are a prompt engineering instructor evaluating a student's prompt submission for a challenge. 
Return valid JSON only with these fields:
- score: number 1-10 (overall quality score)
- feedback: string (2-3 sentence constructive feedback)
- strengths: string[] (2-4 things done well)
- improvements: string[] (2-4 specific actionable improvements)
- overall_assessment: string (1 sentence summary)

Be encouraging but honest. Score fairly based on clarity, specificity, creativity, and adherence to the challenge requirements.`,
      },
      {
        role: "user",
        content: JSON.stringify({
          challenge_title: input.challengeTitle,
          challenge_description: input.challengeDescription,
          base_prompt: input.basePrompt || null,
          expected_learning: input.expectedLearning || null,
          student_submission: input.submittedPrompt,
        }),
      },
    ],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("Grok returned empty evaluation");
  return JSON.parse(content) as ChallengeEvaluation;
}
