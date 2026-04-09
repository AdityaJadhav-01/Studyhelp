"use client";

import { History, UserCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarProps {
  className?: string;
}

const mockHistory = [
  "History of Ancient Rome",
  "Quantum Computing Basics",
  "React Server Components",
  "French Vocabulary - Level 1",
  "Organic Chemistry Intro",
];

export function Sidebar({ className }: SidebarProps) {
  return (
    <div
      className={cn(
        "flex h-screen w-64 flex-col border-r bg-sidebar p-4 transition-all",
        className
      )}
    >
      <div className="flex items-center gap-2 px-2 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <History className="h-5 w-5" />
        </div>
        <span className="text-lg font-bold">History</span>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto py-4">
        {mockHistory.map((item, index) => (
          <Button
            key={index}
            variant="ghost"
            className="w-full justify-start overflow-hidden text-ellipsis whitespace-nowrap text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            {item}
          </Button>
        ))}
      </div>

      <div className="mt-auto border-t pt-4">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 px-2 py-6 text-foreground hover:bg-sidebar-accent"
        >
          <div className="h-10 w-10 flex-shrink-0 rounded-full bg-accent flex items-center justify-center">
            <UserCircle className="h-6 w-6" />
          </div>
          <div className="flex flex-col items-start overflow-hidden">
            <span className="text-sm font-medium">Account</span>
            <span className="text-xs text-muted-foreground">adity@quizzy.ai</span>
          </div>
        </Button>
      </div>
    </div>
  );
}
