import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8 gap-12">
      <div className="space-y-4 text-center">
         <div className="h-12 w-48 bg-primary/10 rounded-full mx-auto flex items-center justify-center overflow-hidden">
            <div className="h-full w-1/3 bg-primary animate-[shimmer_2s_infinite]" />
         </div>
         <p className="text-xl font-bold animate-pulse text-muted-foreground">Thinking and Brainstorming...</p>
      </div>

      <div className="w-full max-w-2xl space-y-8">
        <Skeleton className="h-[200px] w-full rounded-[40px]" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
