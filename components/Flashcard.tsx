"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface FlashcardProps {
  front: string;
  back: string;
}

export function Flashcard({ front, back }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="perspective-1000 w-full max-w-[500px] h-[350px] cursor-pointer group"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div
        className={cn(
          "relative w-full h-full transition-all duration-500 preserve-3d shadow-sm hover:shadow-md rounded-3xl",
          isFlipped ? "rotate-y-180" : ""
        )}
      >
        {/* Front */}
        <div className="absolute inset-0 backface-hidden w-full h-full bg-card border flex flex-col items-center justify-center p-8 text-center rounded-3xl">
          <p className="text-2xl font-medium">{front}</p>
          <p className="mt-auto text-sm text-muted-foreground">Tap to flip</p>
        </div>

        {/* Back */}
        <div className="absolute inset-0 backface-hidden w-full h-full bg-primary text-primary-foreground border flex items-center justify-center p-8 text-center rotate-y-180 rounded-3xl">
          <p className="text-2xl font-medium">{back}</p>
        </div>
      </div>
    </div>
  );
}
