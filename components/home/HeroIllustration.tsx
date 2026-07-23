"use client";
import { motion } from "framer-motion";

export function HeroIllustration() {
  const rings = [0, 1, 2];
  return (
    <div className="relative mx-auto flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
      {rings.map((r) => (
        <motion.div
          key={r}
          className="absolute rounded-full border border-primary/20"
          style={{ width: 120 + r * 70, height: 120 + r * 70 }}
          animate={{ rotate: r % 2 === 0 ? 360 : -360 }}
          transition={{ duration: 20 + r * 8, repeat: Infinity, ease: "linear" }}
        >
          <span
            className="absolute h-2.5 w-2.5 rounded-full bg-gradient-to-r from-primary to-accent shadow-lg shadow-primary/50"
            style={{ top: -5, left: "50%" }}
          />
        </motion.div>
      ))}

      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10 flex h-32 w-32 items-center justify-center rounded-[28px] bg-gradient-to-br from-primary via-fuchsia-500 to-accent shadow-2xl shadow-primary/40"
      >
        <svg viewBox="0 0 24 24" className="h-16 w-16 text-white" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="4" y="8" width="16" height="12" rx="3" />
          <path d="M9 8V5a3 3 0 0 1 6 0v3" />
          <circle cx="9" cy="14" r="1.2" fill="currentColor" />
          <circle cx="15" cy="14" r="1.2" fill="currentColor" />
          <path d="M9.5 17.5h5" strokeLinecap="round" />
        </svg>
      </motion.div>

      {["Llama", "Qwen", "Mistral", "Gemma"].map((m, i) => {
        const angle = (i / 4) * Math.PI * 2;
        return (
          <motion.span
            key={m}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 + i * 0.15 }}
            className="absolute rounded-full border border-border bg-card/80 px-2.5 py-1 text-[10px] font-medium text-foreground backdrop-blur"
            style={{
              top: `calc(50% + ${Math.sin(angle) * 130}px)`,
              left: `calc(50% + ${Math.cos(angle) * 130}px)`,
              transform: "translate(-50%, -50%)",
            }}
          >
            {m}
          </motion.span>
        );
      })}
    </div>
  );
}
