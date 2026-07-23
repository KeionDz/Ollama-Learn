"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Checkbox } from "@/components/ui/checkbox";
import { Callout } from "@/components/content";
import { Badge } from "@/components/ui/badge";
import { ListChecks } from "lucide-react";

const sections: { title: string; items: string[] }[] = [
  {
    title: "Hardware & Proxmox",
    items: [
      "Confirmed enough RAM/VRAM for the target model size",
      "Model disk is on an SSD, not an HDD",
      "Created an LXC or VM with generous CPU, RAM, and disk",
      "Guest is on the bridge (vmbr0) with a reachable LAN IP",
      "If using a GPU: IOMMU enabled, passthrough working (nvidia-smi shows the card)",
    ],
  },
  {
    title: "Ollama install",
    items: [
      "Ollama installed and `ollama --version` works",
      "A model pulled and `ollama run` responds",
      "OLLAMA_HOST=0.0.0.0:11434 set so the API is reachable",
      "GET /api/tags returns JSON from another machine",
      "OLLAMA_KEEP_ALIVE configured to avoid reload latency",
    ],
  },
  {
    title: "Backend API",
    items: [
      "Express API forwards chat to Ollama and returns replies",
      "Streaming endpoint (SSE) implemented",
      "Conversation history handled (full messages resent each turn)",
      "API-key auth on every /api route",
      "Per-IP rate limiting active",
      "try/catch error handling returns clean errors",
      "Request logging in place",
      "GET /health endpoint (unauthenticated) added",
    ],
  },
  {
    title: "RAG & guardrails",
    items: [
      "Embedding model (nomic-embed-text) pulled",
      "Knowledge base chunked and embedded at startup",
      "Similarity search returns sensible top chunks",
      "Strict system prompt forbids off-topic answers",
      "Relevance-score guardrail refuses weak matches",
      "Verified it refuses an unrelated question (no hallucination)",
    ],
  },
  {
    title: "Flutter app",
    items: [
      "App reaches the API (cleartext allowed for LAN, or HTTPS)",
      "Streaming chat with token-by-token rendering",
      "Assistant replies rendered as markdown",
      "Typing indicator, error, and empty states handled",
      "Suggested prompts shown on first load",
    ],
  },
  {
    title: "Production",
    items: [
      "HTTPS via Nginx + Certbot (auto-renewing)",
      "proxy_buffering off so streaming works",
      "Docker Compose with restart: unless-stopped",
      "Nightly backups of data + config (Proxmox snapshot)",
      "Health check monitored with alerting",
      "Known-answer tests pass after every model/app update",
      "Ollama not exposed directly to the public internet",
    ],
  },
];

function Row({ label }: { label: string }) {
  const [done, setDone] = useState(false);
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted/30">
      <Checkbox checked={done} onCheckedChange={setDone} />
      <span className={done ? "line-through opacity-60" : ""}>{label}</span>
    </label>
  );
}

export default function Page() {
  const total = sections.reduce((n, s) => n + s.items.length, 0);
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Checklist" }]} />
      <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent">
            <ListChecks className="h-6 w-6 text-white" />
          </span>
          <Badge variant="accent">Appendix</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Deployment Checklist</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
          A single, tick-as-you-go list covering the whole journey — from Proxmox to a live,
          production assistant. {total} items across six stages.
        </p>
      </motion.header>

      <Callout type="tip" title="How to use this">
        <p>
          Work top to bottom the first time. On later deployments, use it as a pre-flight check. Ticks
          are for this session only — a fresh, honest run each time you ship.
        </p>
      </Callout>

      <div className="mt-6 space-y-6">
        {sections.map((s, i) => (
          <motion.section
            key={s.title}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl border border-border bg-card/40 p-5"
          >
            <h2 className="mb-3 flex items-center gap-2 font-semibold text-foreground">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/15 text-xs font-bold text-primary">
                {i + 1}
              </span>
              {s.title}
            </h2>
            <div className="space-y-0.5">
              {s.items.map((item) => (
                <Row key={item} label={item} />
              ))}
            </div>
          </motion.section>
        ))}
      </div>
    </article>
  );
}
