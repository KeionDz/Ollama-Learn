"use client";
import { useState } from "react";
import { Dumbbell, Trophy, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function Exercise({
  title = "Practice Exercise",
  challenge = false,
  children,
  solution,
}: {
  title?: string;
  challenge?: boolean;
  children: React.ReactNode;
  solution?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const Icon = challenge ? Trophy : Dumbbell;
  return (
    <div
      className={cn(
        "my-6 rounded-2xl border p-5",
        challenge
          ? "border-warning/30 bg-warning/[0.05]"
          : "border-accent/30 bg-accent/[0.05]"
      )}
    >
      <div className="mb-3 flex items-center gap-2">
        <Icon className={cn("h-5 w-5", challenge ? "text-warning" : "text-accent")} />
        <h4 className="font-semibold text-foreground">{title}</h4>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
            challenge ? "bg-warning/15 text-warning" : "bg-accent/15 text-accent"
          )}
        >
          {challenge ? "Challenge" : "Hands-on"}
        </span>
      </div>
      <div className="text-sm leading-relaxed text-muted-foreground [&>p]:mb-2">{children}</div>
      {solution && (
        <div className="mt-3">
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-accent"
          >
            <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
            {open ? "Hide" : "Show"} expected answer
          </button>
          {open && (
            <div className="mt-3 rounded-xl border border-border bg-card/50 p-4 text-sm text-muted-foreground animate-in fade-in-0 slide-in-from-top-1">
              {solution}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
