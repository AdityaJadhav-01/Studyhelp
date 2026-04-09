"use client";

import { useEffect, useState } from "react";

interface ScoreCircleProps {
  score: number;
  total: number;
  size?: number;
}

export function ScoreCircle({ score, total, size = 200 }: ScoreCircleProps) {
  const percentage = (score / total) * 100;
  const radius = size / 2 - 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const [counter, setCounter] = useState(0);

  useEffect(() => {
    const duration = 1500;
    const increment = score / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= score) {
        setCounter(score);
        clearInterval(timer);
      } else {
        setCounter(Math.floor(current * 10) / 10);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [score]);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        className="transform -rotate-90"
        width={size}
        height={size}
      >
        {/* Background circle */}
        <circle
          className="text-muted/20"
          strokeWidth="8"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Progress circle */}
        <circle
          className="text-primary transition-all duration-1000 ease-out"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Score</span>
        <div className="text-4xl font-bold flex items-baseline">
          <span className="text-foreground">{score}</span>
          <span className="text-muted-foreground text-xl">/{total}</span>
        </div>
      </div>
    </div>
  );
}
