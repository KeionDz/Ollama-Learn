"use client";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { useState } from "react";

export function StepIndicator({
  steps,
}: {
  steps: { title: string; content: React.ReactNode }[];
}) {
  const [active, setActive] = useState(0);
  return (
    <div className="my-6">
      <div className="mb-6 flex items-center">
        {steps.map((s, i) => (
          <div key={i} className="flex flex-1 items-center last:flex-none">
            <button
              onClick={() => setActive(i)}
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-all",
                i === active
                  ? "border-transparent bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/30 scale-110"
                  : i < active
                  ? "border-success/40 bg-success/10 text-success"
                  : "border-border bg-muted/40 text-muted-foreground hover:border-primary/40"
              )}
            >
              {i < active ? <Check className="h-4 w-4" /> : i + 1}
            </button>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "mx-2 h-px flex-1 transition-colors",
                  i < active ? "bg-success/40" : "bg-border"
                )}
              />
            )}
          </div>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {steps.map((s, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={cn(
              "text-xs font-medium px-2 py-1 rounded-md transition-colors",
              i === active ? "text-accent" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {s.title}
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-border bg-card/40 p-5 animate-in fade-in-0">
        {steps[active].content}
      </div>
    </div>
  );
}
