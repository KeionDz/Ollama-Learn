"use client";
import { useState } from "react";
import { Check, Copy, Terminal as TerminalIcon } from "lucide-react";
import { cn } from "@/lib/utils";

function highlight(code: string, lang: string) {
  let escaped = code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const rules: [RegExp, string][] = [
    [/(\/\/.*$|#(?!\!).*$)/gm, "text-muted-foreground italic"],
    [/(".*?"|'.*?'|`.*?`)/g, "text-emerald-400"],
    [
      /\b(const|let|var|function|async|await|return|import|from|export|default|if|else|for|while|new|class|extends|try|catch|interface|type|as|of|in|null|undefined|true|false)\b/g,
      "text-violet-400",
    ],
    [
      /\b(curl|sudo|apt|docker|ollama|npm|npx|git|cd|mkdir|systemctl|pct|qm|nano|export|ufw|journalctl)\b/g,
      "text-cyan-400",
    ],
    [/(--?[a-zA-Z-]+)/g, "text-amber-300"],
    [/\b(\d+\.?\d*)\b/g, "text-orange-300"],
  ];

  for (const [re, cls] of rules) {
    escaped = escaped.replace(re, (m) => `<span class="${cls}">${m}</span>`);
  }
  return escaped;
}

export function CodeBlock({
  code,
  lang = "bash",
  filename,
  showLineNumbers = false,
}: {
  code: string;
  lang?: string;
  filename?: string;
  showLineNumbers?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-border bg-[#0b0b10] shadow-lg">
      <div className="flex items-center justify-between border-b border-border/80 bg-white/[0.02] px-4 py-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <TerminalIcon className="h-3.5 w-3.5" />
          <span className="font-mono">{filename ?? lang}</span>
        </div>
        <button
          onClick={handleCopy}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors",
            copied
              ? "text-success"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          )}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="overflow-x-auto p-4">
        <pre className="font-mono text-[13px] leading-relaxed">
          {lines.map((line, i) => (
            <div key={i} className="flex">
              {showLineNumbers && (
                <span className="mr-4 w-5 shrink-0 select-none text-right text-muted-foreground/40">
                  {i + 1}
                </span>
              )}
              <code
                className="text-foreground/90"
                dangerouslySetInnerHTML={{ __html: highlight(line, lang) || "&nbsp;" }}
              />
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
