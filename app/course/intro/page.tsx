"use client";
import {
  LessonHeader,
  LessonComplete,
  LessonNav,
  Summary,
  Callout,
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";
import { Timeline } from "@/components/content/Timeline";
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import {
  Cpu,
  Server,
  Code2,
  Smartphone,
  Database,
  Rocket,
  BookOpen,
  Wrench,
  Terminal,
} from "lucide-react";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Introduction" }]} />
      <LessonHeader slug="intro" />

      <Section title="Welcome">
        <p>
          This course has one goal: by the end, you will be able to <strong>run a private AI
          assistant on your own hardware</strong> and connect it to a real mobile app — no cloud
          provider, no per-token bill, no data leaving your network.
        </p>
        <p>
          We start from absolute fundamentals (what a &quot;token&quot; even is) and finish by
          deploying a complete system: a Flutter app talking to a Node.js API, which talks to{" "}
          <strong>Ollama</strong> running inside <strong>Proxmox</strong>, grounded by a
          retrieval-augmented knowledge base so it answers accurately instead of making things up.
        </p>
      </Section>

      <Section title="What you'll build">
        <p>The through-line of the course is a real project: an assistant for a jeepney-routing app called <strong>ByaheDVO</strong>. Here is the full pipeline you&apos;ll assemble.</p>
        <FlowDiagram
          steps={[
            { icon: Smartphone, label: "Flutter App", color: "#22d3ee" },
            { icon: Code2, label: "Node.js API", color: "#a78bfa" },
            { icon: Database, label: "RAG / Vectors", color: "#fbbf24" },
            { icon: Server, label: "Ollama", color: "#34d399" },
            { icon: Cpu, label: "LLM Model", color: "#f472b6" },
          ]}
        />
      </Section>

      <Section title="How the course is structured">
        <Timeline
          items={[
            {
              icon: BookOpen,
              title: "Part I — Foundations (Ch. 1–3)",
              description:
                "The mental models: how LLMs work, why self-hosting matters, and what Proxmox gives you.",
              badge: "Theory",
            },
            {
              icon: Wrench,
              title: "Part II — Hands-On Setup (Ch. 4–6)",
              description:
                "Install Ollama four different ways, pull the right models, and master every command.",
              badge: "Practical",
            },
            {
              icon: Code2,
              title: "Part III — Building Products (Ch. 7–9)",
              description:
                "A backend API, a Flutter chat UI, and a hallucination-proof RAG assistant.",
              badge: "Coding",
            },
            {
              icon: Rocket,
              title: "Part IV — Production (Ch. 10–12)",
              description:
                "Optimize performance, deploy behind HTTPS, and explore agents & fine-tuning.",
              badge: "Ship it",
            },
            {
              icon: Smartphone,
              title: "Final Project",
              description: "Wire everything together into the complete ByaheDVO assistant.",
              badge: "Capstone",
            },
          ]}
        />
      </Section>

      <Section title="Every lesson follows the same rhythm">
        <p>
          So you always know what to expect, each chapter mixes short explanations with things you
          can <em>do</em>: interactive diagrams, live-looking terminals with expected output,
          copy-ready code, callouts for tips and common mistakes, a hands-on exercise, and a mini
          quiz to lock it in. Tick the <strong>&quot;Mark complete&quot;</strong> button at the
          bottom of each lesson and your progress bar in the sidebar fills up — everything is saved
          in your browser.
        </p>
      </Section>

      <Callout type="info" title="Prerequisites">
        <p>
          You need comfort with a Linux terminal (running commands, editing files) and basic
          programming familiarity. You do <strong>not</strong> need prior AI, machine-learning, or
          Proxmox experience — those are taught from scratch.
        </p>
      </Callout>

      <Callout type="tip" title="Keyboard shortcut">
        <p>
          Press <code>⌘K</code> (or <code>Ctrl K</code>) anywhere to open search and jump between
          lessons instantly.
        </p>
      </Callout>

      <Summary
        points={[
          "The course goes from LLM fundamentals to a fully deployed, self-hosted AI assistant.",
          "The running example is ByaheDVO: Flutter → Node.js API → RAG → Ollama → LLM.",
          "It's split into four parts plus a capstone final project.",
          "Each lesson combines explanation, diagrams, code, an exercise, and a quiz.",
          "Progress and completion badges are tracked automatically in your browser.",
        ]}
      />

      <LessonComplete slug="intro" />
      <LessonNav slug="intro" />
    </article>
  );
}
