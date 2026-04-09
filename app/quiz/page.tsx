"use client";

import { Suspense } from "react";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { QuizQuestion } from "@/components/QuizQuestion";
import { ChevronLeft, ChevronRight, Zap, AlertCircle } from "lucide-react";
import Link from "next/link";
import type { QuizItem } from "@/lib/ai";

const FALLBACK_QUESTIONS: QuizItem[] = [
  {
    question: "What is the capital of France?",
    options: ["A. London", "B. Paris", "C. Berlin", "D. Madrid"],
    correctIndex: 1,
    explanation: "Paris is the capital and largest city of France.",
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["A. Venus", "B. Jupiter", "C. Mars", "D. Saturn"],
    correctIndex: 2,
    explanation: "Mars is called the Red Planet due to iron oxide on its surface.",
  },
  {
    question: "What is the largest mammal on Earth?",
    options: ["A. Elephant", "B. Blue Whale", "C. Giraffe", "D. Orca"],
    correctIndex: 1,
    explanation: "The blue whale is the largest animal ever known to have existed on Earth.",
  },
];

function QuizInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [questions, setQuestions] = useState<QuizItem[]>(FALLBACK_QUESTIONS);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>(
    new Array(FALLBACK_QUESTIONS.length).fill(null)
  );
  const [parseError, setParseError] = useState(false);

  useEffect(() => {
    const raw = searchParams.get("data");
    if (raw) {
      try {
        const parsed = JSON.parse(decodeURIComponent(raw)) as QuizItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setQuestions(parsed);
          setAnswers(new Array(parsed.length).fill(null));
          return;
        }
      } catch {
        setParseError(true);
      }
    }
    setAnswers(new Array(FALLBACK_QUESTIONS.length).fill(null));
  }, [searchParams]);

  const progress = questions.length > 0 ? ((currentStep + 1) / questions.length) * 100 : 0;

  const handleSelect = (option: string) => {
    const newAnswers = [...answers];
    newAnswers[currentStep] = option;
    setAnswers(newAnswers);
  };

  const nextStep = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      const resultData = encodeURIComponent(
        JSON.stringify({ questions, answers })
      );
      router.push(`/results?data=${resultData}`);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const currentQuestion = questions[currentStep];
  const cleanOptions = currentQuestion?.options.map((o) =>
    o.replace(/^[A-D]\.\s*/, "")
  ) ?? [];

  const selectedRaw = answers[currentStep];
  const selectedClean = selectedRaw?.replace(/^[A-D]\.\s*/, "") ?? null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-6 py-8 flex items-center justify-between max-w-5xl mx-auto w-full">
        <div className="flex-1 max-w-md">
          <Progress value={progress} className="h-3 bg-muted" />
          <p className="text-xs text-muted-foreground mt-1.5 font-medium">
            {currentStep + 1} / {questions.length}
          </p>
        </div>
        <div className="flex items-center gap-4 ml-8">
          {parseError && (
            <span className="flex items-center gap-1 text-xs text-amber-600 font-medium">
              <AlertCircle className="h-3.5 w-3.5" /> Using demo questions
            </span>
          )}
          <Link href="/flashcard">
            <Button variant="outline" className="rounded-full gap-2 border-2 hover:bg-accent font-bold">
              <Zap className="h-4 w-4 text-amber-500 fill-amber-500" />
              Switch Flash
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        {currentQuestion && (
          <QuizQuestion
            question={currentQuestion.question}
            options={cleanOptions}
            selectedOption={selectedClean}
            onSelect={handleSelect}
          />
        )}
      </main>

      <footer className="p-8 max-w-5xl mx-auto w-full flex items-center justify-between">
        <Button
          variant="ghost"
          size="lg"
          onClick={prevStep}
          disabled={currentStep === 0}
          className="gap-2 text-lg font-bold hover:bg-accent rounded-2xl px-8 h-16"
        >
          <ChevronLeft className="h-6 w-6" />
          Previous
        </Button>

        <Button
          size="lg"
          onClick={nextStep}
          className="gap-2 text-lg font-bold rounded-2xl px-12 h-16 shadow-lg shadow-primary/20"
        >
          {currentStep === questions.length - 1 ? "Finish" : "Next"}
          <ChevronRight className="h-6 w-6" />
        </Button>
      </footer>
    </div>
  );
}

export default function QuizPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground font-medium animate-pulse">Loading quiz...</p>
        </div>
      </div>
    }>
      <QuizInner />
    </Suspense>
  );
}
