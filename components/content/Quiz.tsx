"use client";
import { useState } from "react";
import { Check, X, HelpCircle, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

type Question = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export function Quiz({ title = "Knowledge Check", questions }: { title?: string; questions: Question[] }) {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  const reset = () => {
    setSelected({});
    setRevealed({});
  };

  const score = Object.keys(revealed).filter(
    (k) => selected[Number(k)] === questions[Number(k)].answer
  ).length;
  const allRevealed = Object.keys(revealed).length === questions.length;

  return (
    <div className="my-6 rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/[0.06] to-accent/[0.04] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary" />
          <h4 className="font-semibold text-foreground">{title}</h4>
        </div>
        {allRevealed && (
          <button
            onClick={reset}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Retry
          </button>
        )}
      </div>

      {allRevealed && (
        <div className="mb-4 rounded-lg bg-card/60 px-4 py-2 text-sm font-medium text-foreground">
          You scored {score} / {questions.length}
          {score === questions.length ? " — perfect! 🎉" : " — review the explanations below."}
        </div>
      )}

      <div className="space-y-5">
        {questions.map((q, qi) => (
          <div key={qi}>
            <p className="mb-2.5 text-sm font-medium text-foreground">
              {qi + 1}. {q.question}
            </p>
            <div className="grid gap-2">
              {q.options.map((opt, oi) => {
                const isSelected = selected[qi] === oi;
                const isCorrect = q.answer === oi;
                const show = revealed[qi];
                return (
                  <button
                    key={oi}
                    disabled={show}
                    onClick={() => {
                      setSelected((s) => ({ ...s, [qi]: oi }));
                      setRevealed((r) => ({ ...r, [qi]: true }));
                    }}
                    className={cn(
                      "flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition-all",
                      !show && "border-border bg-card/40 hover:border-primary/50 hover:bg-muted/40",
                      show && isCorrect && "border-success/50 bg-success/10 text-foreground",
                      show && isSelected && !isCorrect && "border-danger/50 bg-danger/10 text-foreground",
                      show && !isCorrect && !isSelected && "border-border bg-card/20 opacity-60"
                    )}
                  >
                    <span>{opt}</span>
                    {show && isCorrect && <Check className="h-4 w-4 text-success" />}
                    {show && isSelected && !isCorrect && <X className="h-4 w-4 text-danger" />}
                  </button>
                );
              })}
            </div>
            {revealed[qi] && (
              <p className="mt-2 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground animate-in fade-in-0">
                <span className="font-semibold text-foreground">Why: </span>
                {q.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
