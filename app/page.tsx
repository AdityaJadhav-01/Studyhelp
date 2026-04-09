"use client";

import { ArrowRight, FileText, X, Loader2, Upload } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useRef, useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { generateContent } from "@/app/actions";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"quiz" | "flashcard">("quiz");
  const [count, setCount] = useState(10);
  const [notes, setNotes] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractText = async (file: File): Promise<string> => {
    const ext = file.name.split(".").pop()?.toLowerCase();

    if (ext === "txt") {
      return await file.text();
    }

    if (ext === "pdf" || ext === "docx") {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/extract", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Failed to extract file text.");
      const json = await res.json();
      return json.text as string;
    }

    throw new Error("Unsupported file type. Use PDF, DOCX, or TXT.");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError(null);
    setFileName(file.name);
    try {
      const text = await extractText(file);
      setNotes(text);
    } catch (err: unknown) {
      setFileError(err instanceof Error ? err.message : "Could not read file.");
      setFileName(null);
    }
    e.target.value = "";
  };

  const clearFile = () => {
    setFileName(null);
    setNotes("");
    setFileError(null);
  };

  const handleGenerate = () => {
    if (!notes.trim() || notes.trim().length < 20) {
      setFileError("Please paste some notes or upload a file first.");
      return;
    }
    setFileError(null);
    const formData = new FormData();
    formData.set("notes", notes);
    formData.set("mode", activeTab);
    formData.set("count", String(count));
    startTransition(async () => {
      try {
        await generateContent(formData);
      } catch (err: unknown) {
        if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) return;
        setFileError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      }
    });
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar className="hidden md:flex" />

      <main className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-y-auto">
        <div className="max-w-4xl w-full flex flex-col items-center gap-12">

          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-6xl font-black tracking-tighter text-foreground md:text-7xl">
              Quizzy <span className="text-primary">AI</span>
            </h1>
            <p className="text-lg text-muted-foreground font-medium uppercase tracking-widest">
              Learn any topic with fun
            </p>
          </div>

          {/* Main Action Card */}
          <Card className="w-full max-w-2xl bg-card border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] rounded-[40px] p-8 md:p-12 overflow-hidden">
            <div className="flex flex-col gap-8">

              {/* Notes Input Zone */}
              <div className="relative">
                {fileName ? (
                  <div className="flex items-center gap-3 p-4 rounded-2xl border-2 border-primary/30 bg-primary/5">
                    <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="text-sm font-medium text-foreground flex-1 truncate">{fileName}</span>
                    <button onClick={clearFile} className="text-muted-foreground hover:text-destructive transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <Textarea
                    id="notes-input"
                    placeholder="Paste your notes here... (or upload a PDF, DOCX, or TXT file below)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="min-h-[180px] resize-none rounded-3xl border-2 text-base focus:border-primary/50 bg-muted/30 placeholder:text-muted-foreground/60"
                  />
                )}

                {/* File upload */}
                <div className="mt-3 flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors font-medium px-3 py-1.5 rounded-xl hover:bg-muted"
                  >
                    <Upload className="h-4 w-4" />
                    Upload file
                    <span className="text-xs text-muted-foreground/60">PDF, DOCX, TXT</span>
                  </button>
                  {notes && !fileName && (
                    <span className="ml-auto text-xs text-muted-foreground">{notes.length} chars</span>
                  )}
                </div>

                {fileError && (
                  <p className="mt-2 text-sm text-destructive font-medium px-1">{fileError}</p>
                )}
              </div>

              {/* Bottom Controls Row */}
              <div className="flex flex-col sm:flex-row gap-6 items-stretch sm:items-end">

                {/* Mode Toggle */}
                <div className="flex-1 space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">Mode</label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-muted rounded-2xl">
                    <button
                      onClick={() => setActiveTab("quiz")}
                      className={cn(
                        "py-3 px-4 rounded-xl text-sm font-bold transition-all",
                        activeTab === "quiz" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Quiz
                    </button>
                    <button
                      onClick={() => setActiveTab("flashcard")}
                      className={cn(
                        "py-3 px-4 rounded-xl text-sm font-bold transition-all",
                        activeTab === "flashcard" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Flash card
                    </button>
                  </div>
                </div>

                {/* Quiz Size */}
                <div className="flex-1 space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">Size</label>
                  <div className="flex gap-2">
                    {[8, 10, 12].map((size) => (
                      <button
                        key={size}
                        onClick={() => setCount(size)}
                        className={cn(
                          "flex-1 py-3 rounded-xl border-2 font-bold transition-all",
                          count === size
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border hover:border-primary/50 hover:bg-accent"
                        )}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <div className="flex justify-end sm:pb-0 items-end">
                  <Button
                    size="icon"
                    disabled={isPending}
                    onClick={handleGenerate}
                    className="h-16 w-16 rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-70 disabled:scale-100"
                  >
                    {isPending ? (
                      <Loader2 className="h-7 w-7 animate-spin" />
                    ) : (
                      <ArrowRight className="h-8 w-8" />
                    )}
                  </Button>
                </div>
              </div>

            </div>
          </Card>

          {isPending && (
            <p className="text-sm text-muted-foreground animate-pulse font-medium">
              Generating with AI — this may take a few seconds...
            </p>
          )}

        </div>
      </main>
    </div>
  );
}
