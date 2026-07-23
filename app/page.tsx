"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  BarChart3,
  ListChecks,
  Server,
  Cpu,
  Cloud,
  Code2,
  Smartphone,
  Database,
  Rocket,
  Sparkles,
  ShieldCheck,
  Zap,
  Lock,
} from "lucide-react";
import { HeroIllustration } from "@/components/home/HeroIllustration";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { lessons, groups } from "@/lib/course-data";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
};

const overview = [
  { icon: Clock, label: "Learning time", value: "~7 hours", sub: "13 chapters + project" },
  { icon: BarChart3, label: "Difficulty", value: "Beginner → Advanced", sub: "No prior AI knowledge" },
  { icon: ListChecks, label: "Prerequisites", value: "Basic Linux & terminal", sub: "Everything else is taught" },
];

const highlights = [
  { icon: Cpu, title: "Understand LLMs deeply", desc: "Tokens, context windows, quantization, VRAM — visualized, not hand-waved." },
  { icon: Server, title: "Install on Proxmox", desc: "Native, Docker, LXC, and VM — with GPU passthrough explained." },
  { icon: Code2, title: "Build a real backend", desc: "A production-style Node.js + Express API with streaming and auth." },
  { icon: Smartphone, title: "Connect Flutter", desc: "A polished chat UI with streaming, markdown, and conversation memory." },
  { icon: Database, title: "Master RAG", desc: "Embeddings, vector search, and guardrails so your AI never hallucinates." },
  { icon: Rocket, title: "Ship to production", desc: "HTTPS, reverse proxies, backups, monitoring, and a launch checklist." },
];

const why = [
  { icon: Lock, title: "Privacy", desc: "Your prompts and data never leave your hardware." },
  { icon: Zap, title: "Latency", desc: "No round-trips to a cloud provider — inference happens on your LAN." },
  { icon: ShieldCheck, title: "Control", desc: "No rate limits, no surprise pricing, no model deprecations." },
];

const groupIcon: Record<string, typeof Cpu> = {
  Introduction: Sparkles,
  "Part I — Foundations": Cpu,
  "Part II — Hands-On Setup": Server,
  "Part III — Building Products": Code2,
  "Part IV — Production": Rocket,
  "Final Project": Smartphone,
};

export default function Home() {
  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="mx-auto grid max-w-[1400px] items-center gap-8 px-6 pb-16 pt-16 lg:grid-cols-2 lg:pt-24">
          <div>
            <motion.div {...fadeUp}>
              <Badge variant="accent" className="mb-5">
                <Sparkles className="h-3 w-3" /> Interactive course · 2026 edition
              </Badge>
            </motion.div>
            <motion.h1
              {...fadeUp}
              transition={{ delay: 0.05 }}
              className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
            >
              Learn <span className="gradient-text">Ollama</span> &<br />
              Self-Hosted AI
            </motion.h1>
            <motion.p
              {...fadeUp}
              transition={{ delay: 0.1 }}
              className="mt-5 max-w-xl text-lg text-muted-foreground"
            >
              A hands-on journey from &quot;what is a token?&quot; to shipping a complete AI
              assistant on your own Proxmox server — private, fast, and entirely yours.
            </motion.p>
            <motion.div
              {...fadeUp}
              transition={{ delay: 0.15 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link href="/course/intro">
                <Button size="lg">
                  Start Learning <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#overview">
                <Button size="lg" variant="outline">
                  Course Overview
                </Button>
              </a>
            </motion.div>
            <motion.div
              {...fadeUp}
              transition={{ delay: 0.2 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground"
            >
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> ~7 hours</span>
              <span className="flex items-center gap-1.5"><BarChart3 className="h-4 w-4" /> Beginner-friendly</span>
              <span className="flex items-center gap-1.5"><ListChecks className="h-4 w-4" /> 13 chapters</span>
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <HeroIllustration />
          </motion.div>
        </div>
      </section>

      {/* Why local AI */}
      <section className="mx-auto max-w-[1400px] px-6 py-12">
        <div className="grid gap-4 sm:grid-cols-3">
          {why.map((w, i) => (
            <motion.div
              key={w.title}
              {...fadeUp}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-2xl p-5"
            >
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <w.icon className="h-5 w-5" />
              </span>
              <h3 className="font-semibold text-foreground">{w.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{w.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Overview */}
      <section id="overview" className="mx-auto max-w-[1400px] px-6 py-12">
        <motion.h2 {...fadeUp} className="text-2xl font-bold sm:text-3xl">
          Course overview
        </motion.h2>
        <motion.p {...fadeUp} transition={{ delay: 0.05 }} className="mt-2 max-w-2xl text-muted-foreground">
          Everything you need to go from zero to a production self-hosted AI assistant.
        </motion.p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {overview.map((o, i) => (
            <motion.div
              key={o.label}
              {...fadeUp}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-border bg-card/40 p-6"
            >
              <o.icon className="h-6 w-6 text-accent" />
              <p className="mt-4 text-xs uppercase tracking-wide text-muted-foreground">{o.label}</p>
              <p className="mt-1 text-lg font-semibold text-foreground">{o.value}</p>
              <p className="text-sm text-muted-foreground">{o.sub}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((h, i) => (
            <motion.div
              key={h.title}
              {...fadeUp}
              transition={{ delay: i * 0.06 }}
              className="group rounded-2xl border border-border bg-card/40 p-5 transition-colors hover:border-primary/40"
            >
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 text-accent">
                <h.icon className="h-5 w-5" />
              </span>
              <h3 className="font-semibold text-foreground">{h.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{h.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Roadmap */}
      <section className="mx-auto max-w-[1400px] px-6 py-12">
        <motion.h2 {...fadeUp} className="text-2xl font-bold sm:text-3xl">
          Course roadmap
        </motion.h2>
        <motion.p {...fadeUp} transition={{ delay: 0.05 }} className="mt-2 text-muted-foreground">
          Thirteen chapters, grouped into five parts, ending with a full ship-it project.
        </motion.p>
        <div className="relative mt-10 space-y-10">
          <div className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-primary via-border to-transparent" />
          {groups.map((group, gi) => {
            const Icon = groupIcon[group] ?? Cpu;
            const groupLessons = lessons.filter((l) => l.group === group);
            return (
              <motion.div key={group} {...fadeUp} transition={{ delay: gi * 0.05 }} className="relative pl-14">
                <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card glass">
                  <Icon className="h-5 w-5 text-accent" />
                </span>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {group}
                </h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {groupLessons.map((l) => (
                    <Link
                      key={l.slug}
                      href={`/course/${l.slug}`}
                      className="group flex items-center justify-between rounded-xl border border-border bg-card/40 px-4 py-3 transition-colors hover:border-primary/40 hover:bg-muted/40"
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-xs text-muted-foreground">{l.number}</span>
                        <span className="text-sm font-medium text-foreground">{l.shortTitle}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                    </Link>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1400px] px-6 py-16">
        <motion.div
          {...fadeUp}
          className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/15 via-card to-accent/10 p-10 text-center"
        >
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
          <h2 className="relative text-2xl font-bold sm:text-3xl">Ready to run AI on your own metal?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-muted-foreground">
            Start with the fundamentals and finish by deploying the ByaheDVO assistant end-to-end.
          </p>
          <Link href="/course/intro" className="relative mt-6 inline-block">
            <Button size="lg">
              Begin Chapter 00 <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        Ollama Academy · An interactive course on self-hosted AI · Built with Next.js, TypeScript & Framer Motion
      </footer>
    </div>
  );
}
