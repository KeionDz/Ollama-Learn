"use client";
import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export function ExpandableNote({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="my-4 overflow-hidden rounded-xl border border-border bg-card/40">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2.5 px-4 py-3 text-left text-sm font-medium text-foreground hover:bg-muted/40"
      >
        <span
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded-md bg-primary/15 text-primary"
          )}
        >
          {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        </span>
        {label}
      </button>
      {open && (
        <div className="border-t border-border px-4 py-3 text-sm text-muted-foreground animate-in fade-in-0 slide-in-from-top-1 [&>p]:mb-2">
          {children}
        </div>
      )}
    </div>
  );
}
