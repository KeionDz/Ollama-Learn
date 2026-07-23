"use client";
import { motion } from "framer-motion";

const tokens = ["Self", "-", "host", "ing", " AI", " is", " power", "ful"];
const colors = ["#a78bfa", "#22d3ee", "#34d399", "#fbbf24", "#f472b6", "#60a5fa", "#f97316", "#a3e635"];

export function TokenizerViz() {
  return (
    <div className="my-6 rounded-2xl border border-border bg-card/30 p-6">
      <p className="mb-3 text-xs uppercase tracking-wide text-muted-foreground">
        How a model sees text — as tokens, not words
      </p>
      <div className="flex flex-wrap gap-1.5">
        {tokens.map((t, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="rounded-md px-2.5 py-1.5 font-mono text-sm"
            style={{ background: `${colors[i]}22`, color: colors[i], border: `1px solid ${colors[i]}44` }}
          >
            {t.replace(" ", "␣")}
          </motion.span>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        8 tokens ≈ 6 words. A rough rule of thumb: <span className="text-foreground">1 token ≈ 0.75 words</span>.
      </p>
    </div>
  );
}
