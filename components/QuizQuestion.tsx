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
              "h-auto min-h-[80px] text-lg justify-start items-start gap-4 px-6 py-4 rounded-2xl border-2 transition-all hover:border-primary/50 hover:bg-accent/50 active:scale-95 transition-transform",
              selectedOption === option
                ? "border-primary bg-primary/20 scale-[1.02] shadow-[0_0_15px_rgba(var(--primary),0.2)]"
                : "border-border"
            )}
          >
            <span className="font-bold text-primary mt-1">
              {labels[index]}.
            </span>

            <span className="whitespace-normal break-words text-left">
              {option}
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
}