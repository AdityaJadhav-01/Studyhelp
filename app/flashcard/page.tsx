"use client";

import { Suspense, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Flashcard } from "@/components/Flashcard";
import { ChevronLeft, ChevronRight, BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { FlashcardItem } from "@/lib/ai";

const FALLBACK: FlashcardItem[] = [
  { front: "What is React State?", back: "An object that holds information about a component's current behavior." },
  { front: "What is JSX?", back: "A syntax extension for JavaScript that looks like HTML." },
  { front: "What is a Hook?", back: "A function that lets you 'hook into' React state and lifecycle features." },
  { front: "What is Next.js?", back: "A React framework for building full-stack web applications." },
  { front: "What is Tailwind CSS?", back: "A utility-first CSS framework for rapid UI development." },
  { front: "What is TypeScript?", back: "A strongly typed programming language that builds on JavaScript." },
  { front: "What is Shadcn/UI?", back: "Re-usable components built with Radix UI and Tailwind CSS." },
];

function FlashcardInner() {
  const searchParams = useSearchParams();
  const [cards, setCards] = useState<FlashcardItem[]>(FALLBACK);
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    const raw = searchParams.get("data");
    if (raw) {
      try {
        const parsed = JSON.parse(decodeURIComponent(raw)) as FlashcardItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCards(parsed);
          setCurrentIdx(0);
        }
      } catch {
        // silently fall back
      }
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-6 py-8 flex items-center justify-between max-w-5xl mx-auto w-full overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 pr-8">
          {cards.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIdx(idx)}
              className={cn(
                "h-10 w-10 rounded-xl font-bold transition-all border-2 flex-shrink-0",
                currentIdx === idx
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary/50"
              )}
            >
              {idx + 1}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 flex-shrink-0">
          <Link href="/quiz">
            <Button variant="outline" className="rounded-full gap-2 border-2 hover:bg-accent font-bold">
              <BrainCircuit className="h-4 w-4 text-blue-500" />
              Switch Quiz
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 gap-8 overflow-hidden">
        <div className="hidden lg:block opacity-20 transform -translate-x-12 scale-90 blur-[1px]">
          <Card className="w-64 h-[350px] bg-card border rounded-3xl" />
        </div>

        <Flashcard
          key={currentIdx}
          front={cards[currentIdx]?.front ?? ""}
          back={cards[currentIdx]?.back ?? ""}
        />

        <div className="hidden lg:block opacity-20 transform translate-x-12 scale-90 blur-[1px]">
          <Card className="w-64 h-[350px] bg-card border rounded-3xl" />
        </div>
      </main>

      <footer className="p-8 max-w-5xl mx-auto w-full flex items-center justify-between">
        <Button
          variant="ghost"
          size="lg"
          onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
          disabled={currentIdx === 0}
          className="gap-2 text-lg font-bold hover:bg-accent rounded-2xl px-8 h-16"
        >
          <ChevronLeft className="h-6 w-6" />
          Prev
        </Button>

        <Button
          size="lg"
          onClick={() => setCurrentIdx(Math.min(cards.length - 1, currentIdx + 1))}
          disabled={currentIdx === cards.length - 1}
          className="gap-2 text-lg font-bold rounded-2xl px-12 h-16 shadow-lg shadow-primary/20"
        >
          Next
          <ChevronRight className="h-6 w-6" />
        </Button>
      </footer>
    </div>
  );
}

export default function FlashcardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground font-medium animate-pulse">Loading flashcards...</p>
        </div>
      </div>
    }>
      <FlashcardInner />
    </Suspense>
  );
}
