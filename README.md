# Ollama Academy — Self-Hosting AI on Proxmox

An interactive, beginner-to-advanced learning platform that teaches you to install, configure, and ship a self-hosted AI assistant with **Ollama** on **Proxmox VE** — ending with a complete Flutter + Node.js + RAG project (the "ByaheDVO" transit assistant).

Built like a premium documentation site: dark mode, glassmorphism, animated gradient blobs, a persistent collapsible sidebar with live progress tracking, ⌘K search, quizzes, exercises, interactive diagrams, and completion badges.

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **TailwindCSS** with a custom dark design system
- **Framer Motion** for animations
- **Radix UI** primitives (shadcn/ui-style components)
- **Lucide** icons

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Run the dev server
npm run dev

# 3. Open the site
# http://localhost:3000
```

To create a production build:

```bash
npm run build
npm start
```

> **Fonts:** Inter and JetBrains Mono load from Google Fonts via a `<link>` in `app/layout.tsx`. When offline, the site gracefully falls back to the system font stack — no build step depends on network access.

## Project structure

```
app/
  layout.tsx            Root layout (nav, blobs, providers, fonts)
  page.tsx              Home (hero, overview, roadmap, CTA)
  globals.css           Design system + prose styles
  providers.tsx         Progress + Tooltip context providers
  course/
    layout.tsx          Sidebar + content shell
    intro/              Course introduction & roadmap
    chapter-1 … 12/     The 12 chapters
    final-project/      Capstone: full ByaheDVO assistant
    appendix/           Interactive deployment checklist
    resources/          Links + glossary
components/
  ui/                   Button, Card, Badge, Tabs, Accordion, Dialog,
                        Tooltip, Checkbox, Progress (shadcn-style)
  layout/               Navbar, Sidebar, SearchDialog, Breadcrumbs, Blobs
  content/              CodeBlock, Terminal, Callout, Quiz, Exercise,
                        Timeline, StepIndicator, ComparisonTable,
                        ExpandableNote, LessonScaffold, Prose, KeyTerms
  diagrams/             ArchitectureDiagram, FlowDiagram, TokenizerViz
  home/                 HeroIllustration
lib/
  course-data.ts        Lesson metadata (sidebar, search, nav)
  progress-context.tsx  localStorage-backed progress + badges
  utils.ts              cn() class helper
```

## Course outline

**Part I — Foundations**
1. What is Ollama? (LLMs, tokens, context, quantization, VRAM)
2. Understanding Self-Hosting (cloud vs local trade-offs)
3. Understanding Proxmox (VMs, LXC, networking, GPU passthrough)

**Part II — Hands-On Setup**
4. Installing Ollama (native, Docker, LXC, VM)
5. Downloading Models (families, sizing, quantization)
6. Using Ollama (CLI, Modelfiles, parameters, REST API)

**Part III — Building Products**
7. Building an API (Node.js/Express, streaming, auth, rate limiting)
8. Flutter Integration (streaming chat UI, markdown, states)
9. Building ByaheDVO AI (RAG, embeddings, vector search, guardrails)

**Part IV — Production**
10. Performance Optimization (GPU, caching, concurrency, benchmarking)
11. Deployment (HTTPS, Nginx, Cloudflare, Docker Compose, backups)
12. Advanced Topics (routing, vision, voice, agents, fine-tuning)

**Final Project** — Ship the complete ByaheDVO assistant end to end.

## Notes

- Progress and completion badges are stored in `localStorage` (per browser).
- All diagrams are SVG/CSS-based — no image assets required.
- Code samples are illustrative teaching material for building your own stack.
