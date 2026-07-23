"use client";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProgressProvider } from "@/lib/progress-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ProgressProvider>
      <TooltipProvider delayDuration={150}>{children}</TooltipProvider>
    </ProgressProvider>
  );
}
