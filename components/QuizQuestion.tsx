"use client";


import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuizQuestionProps {
  question: string;
  options: string[];
  selectedOption?: string | null;
  onSelect: (option: string) => void;
}

export function QuizQuestion({
  question,
  options,
  selectedOption,
  onSelect,
}: QuizQuestionProps) {
  const labels = ["A", "B", "C", "D"];

  return (
    <div className="flex flex-col gap-8 w-full max-w-2xl mx-auto">
      <div className="rounded-3xl border bg-card p-12 shadow-sm min-h-[200px] flex items-center justify-center text-center">
        <h2 className="text-2xl font-semibold leading-tight text-card-foreground">
          {question}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((option, index) => (
          <Button
            key={index}
            variant="outline"
            onClick={() => onSelect(option)}
            className={cn(
              "h-20 text-lg justify-start gap-4 px-6 rounded-2xl border-2 transition-all hover:border-primary/50 hover:bg-accent/50",
              selectedOption === option
                ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(var(--primary),0.1)]"
                : "border-border"
            )}
          >
            <span className="font-bold text-primary">{labels[index]}.</span>
            <span className="truncate">{option}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
