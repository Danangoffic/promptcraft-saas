import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { challengeRepository } from "@/lib/db/challenges";
import { evaluateChallengeSubmission } from "@/lib/evaluate-challenge";

const MAX_SUBMISSIONS_PER_CHALLENGE = 3;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: challengeId } = await params;
  const body = await request.json();
  const { submittedPrompt } = body;

  if (!submittedPrompt || typeof submittedPrompt !== "string" || submittedPrompt.trim().length < 10) {
    return NextResponse.json(
      { error: "Prompt minimal 10 karakter" },
      { status: 400 }
    );
  }

  // Check challenge exists
  const challenge = await challengeRepository.findById(challengeId);
  if (!challenge || !challenge.isPublished) {
    return NextResponse.json({ error: "Challenge tidak ditemukan" }, { status: 404 });
  }

  // Check submission limit
  const submissionCount = await challengeRepository.countUserSubmissions(challengeId, user.id);
  if (submissionCount >= MAX_SUBMISSIONS_PER_CHALLENGE) {
    return NextResponse.json(
      { error: `Maksimal ${MAX_SUBMISSIONS_PER_CHALLENGE} submission per challenge` },
      { status: 403 }
    );
  }

  try {
    // Evaluate with AI
    const evaluation = await evaluateChallengeSubmission({
      challengeTitle: challenge.title,
      challengeDescription: challenge.description,
      basePrompt: challenge.basePrompt,
      expectedLearning: challenge.expectedLearning,
      submittedPrompt: submittedPrompt.trim(),
    });

    // Save submission
    const submission = await challengeRepository.createSubmission({
      challengeId,
      userId: user.id,
      submittedPrompt: submittedPrompt.trim(),
      aiFeedback: evaluation,
      score: evaluation.score,
    });

    return NextResponse.json({
      submission: {
        id: submission.id,
        score: evaluation.score,
        feedback: evaluation.feedback,
        strengths: evaluation.strengths,
        improvements: evaluation.improvements,
        overallAssessment: evaluation.overall_assessment,
      },
    });
  } catch (error) {
    console.error("Challenge evaluation failed:", error);
    return NextResponse.json(
      { error: "Evaluasi gagal. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
