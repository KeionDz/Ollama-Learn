"use client";
import { CodeBlock } from "./CodeBlock";

export function Terminal({
  command,
  output,
  title = "terminal",
}: {
  command: string;
  output?: string;
  title?: string;
}) {
  return (
    <div className="my-5 overflow-hidden rounded-xl border border-border bg-[#0b0b10] shadow-lg">
      <div className="flex items-center gap-1.5 border-b border-border/80 bg-white/[0.02] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
        <span className="ml-3 font-mono text-xs text-muted-foreground">{title}</span>
      </div>
      <div className="p-4 font-mono text-[13px] leading-relaxed">
        <div className="text-accent">
          <span className="text-success">$</span> {command}
        </div>
        {output && (
          <pre className="mt-2 whitespace-pre-wrap text-muted-foreground">{output}</pre>
        )}
      </div>
    </div>
  );
}
