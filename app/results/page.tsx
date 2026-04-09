"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ScoreCircle } from "@/components/ScoreCircle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Home, RefreshCw, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import type { QuizItem } from "@/lib/ai";

interface ResultData {
  questions: QuizItem[];
  answers: (string | null)[];
}

interface ReviewItem {
  question: string;
  correct: boolean;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
}

const FALLBACK_REVIEW: ReviewItem[] = [
  {
    question: "What is the capital of France?",
    correct: true,
    userAnswer: "Paris",
    correctAnswer: "Paris",
    explanation: "Paris is the capital and largest city of France.",
  },
  {
    question: "Which planet is the Red Planet?",
    correct: true,
    userAnswer: "Mars",
    correctAnswer: "Mars",
    explanation: "Mars appears red due to iron oxide on its surface.",
  },
  {
    question: "What is the largest mammal?",
    correct: false,
    userAnswer: "Elephant",
    correctAnswer: "Blue Whale",
    explanation: "The Blue Whale is the largest animal ever known.",
  },
];

function ResultsInner() {
  const searchParams = useSearchParams();
  const [score, setScore] = useState(8);
  const [total, setTotal] = useState(10);
  const [review, setReview] = useState<ReviewItem[]>([]);

  useEffect(() => {
    const raw = searchParams.get("data");
    if (!raw) return;
    try {
      const { questions, answers }: ResultData = JSON.parse(decodeURIComponent(raw));
      if (!Array.isArray(questions) || questions.length === 0) return;

      const items: ReviewItem[] = questions.map((q, i) => {
        const userAnswerRaw = answers[i] ?? "";
        const correctOption = q.options[q.correctIndex];
        const correctClean = correctOption?.replace(/^[A-D]\.\s*/, "") ?? "";
        const isCorrect = userAnswerRaw.trim().toLowerCase() === correctClean.trim().toLowerCase();
        return {
          question: q.question,
          correct: isCorrect,
          userAnswer: userAnswerRaw || "Not answered",
          correctAnswer: correctClean,
          explanation: q.explanation,
        };
      });

      setScore(items.filter((r) => r.correct).length);
      setTotal(questions.length);
      setReview(items);
    } catch {
      // keep defaults
    }
  }, [searchParams]);

  const displayReview = review.length > 0 ? review : FALLBACK_REVIEW;
  const displayScore = review.length > 0 ? score : 8;
  const displayTotal = review.length > 0 ? total : 10;

  return (
    <div className="min-h-screen bg-background flex flex-col p-6 md:p-12">
      <header className="max-w-4xl mx-auto w-full mb-8">
        <Link href="/">
          <Button variant="ghost" className="gap-2 font-bold hover:bg-accent rounded-xl">
            <Home className="h-5 w-5" />
            Home
          </Button>
        </Link>
      </header>

      <main className="max-w-2xl mx-auto w-full flex flex-col items-center gap-12">
        <ScoreCircle score={displayScore} total={displayTotal} size={280} />

        <div className="w-full space-y-4">
          <h3 className="text-xl font-bold px-2 mb-6 uppercase tracking-wider text-muted-foreground">
            Review
          </h3>
          <div className="space-y-4">
            {displayReview.map((result, idx) => (
              <Card key={idx} className="p-6 rounded-3xl border shadow-sm flex items-start gap-4">
                {result.correct ? (
                  <CheckCircle2 className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                ) : (
                  <XCircle className="h-6 w-6 text-destructive mt-1 flex-shrink-0" />
                )}
                <div className="space-y-2 min-w-0">
                  <p className="font-semibold text-lg leading-snug">{result.question}</p>
                  {!result.correct && (
                    <p className="text-sm text-muted-foreground">
                      Your answer:{" "}
                      <span className="text-destructive font-medium">{result.userAnswer}</span>
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground bg-muted/50 p-2 px-4 rounded-xl inline-block">
                    {result.correct
                      ? `✓ Correct — ${result.explanation}`
                      : `Correct answer: "${result.correctAnswer}". ${result.explanation}`}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <Link href="/">
            <Button
              size="lg"
              className="rounded-2xl h-16 px-12 text-lg font-bold shadow-xl shadow-primary/20 gap-3"
            >
              <RefreshCw className="h-5 w-5" />
              New Quiz
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground font-medium animate-pulse">Loading results...</p>
        </div>
      </div>
    }>
      <ResultsInner />
    </Suspense>
  );
}
