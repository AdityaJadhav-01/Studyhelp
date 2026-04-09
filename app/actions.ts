"use server";

import { redirect } from "next/navigation";
import { generateQuizOrFlashcard } from "@/lib/ai";

export async function generateContent(formData: FormData) {
  const notes = formData.get("notes") as string;
  const mode = formData.get("mode") as "quiz" | "flashcard";
  const count = parseInt(formData.get("count") as string, 10) || 10;

  if (!notes || notes.trim().length < 20) {
    throw new Error("Please provide at least a few sentences of notes to generate from.");
  }

  if (mode !== "quiz" && mode !== "flashcard") {
    throw new Error("Invalid mode. Must be 'quiz' or 'flashcard'.");
  }

  const result = await generateQuizOrFlashcard(notes.trim(), mode, count);

  const encoded = encodeURIComponent(JSON.stringify(result.items));

  if (mode === "quiz") {
    redirect(`/quiz?data=${encoded}`);
  } else {
    redirect(`/flashcard?data=${encoded}`);
  }
}
