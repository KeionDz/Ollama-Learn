"use client";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";

export function FlowDiagram({
  steps,
}: {
  steps: { icon: LucideIcon; label: string; color?: string }[];
}) {
  return (
    <div className="my-6 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-border bg-card/30 p-6">
      {steps.map((s, i) => {
        const Icon = s.icon;
        return (
          <div key={i} className="flex items-center gap-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="flex w-24 flex-col items-center gap-2 rounded-xl border border-border bg-card/60 px-2 py-3 text-center"
            >
              <span
                className="flex h-10 w-10 items-center justify-center rounded-lg"
                style={{ background: `${s.color ?? "#a78bfa"}22`, color: s.color ?? "#a78bfa" }}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-xs font-medium text-foreground leading-tight">{s.label}</span>
            </motion.div>
            {i < steps.length - 1 && <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
          </div>
        );
      })}
    </div>
  );
}
