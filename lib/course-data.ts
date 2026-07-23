export type Lesson = {
  slug: string;
  title: string;
  shortTitle: string;
  number: string; // "01", "02", "Ch. 3" etc
  group: string;
  minutes: number;
  description: string;
};

export const groups = [
  "Introduction",
  "Part I — Foundations",
  "Part II — Hands-On Setup",
  "Part III — Building Products",
  "Part IV — Production",
  "Final Project",
] as const;

export const lessons: Lesson[] = [
  {
    slug: "intro",
    title: "Course Introduction & Roadmap",
    shortTitle: "Introduction",
    number: "00",
    group: "Introduction",
    minutes: 8,
    description: "What you'll build, how the course is structured, and what you need before you start.",
  },
  {
    slug: "chapter-1",
    title: "What is Ollama?",
    shortTitle: "What is Ollama?",
    number: "01",
    group: "Part I — Foundations",
    minutes: 25,
    description: "LLMs, inference, tokens, context windows, quantization, and how Ollama runs models locally.",
  },
  {
    slug: "chapter-2",
    title: "Understanding Self-Hosting",
    shortTitle: "Self-Hosting vs Cloud",
    number: "02",
    group: "Part I — Foundations",
    minutes: 20,
    description: "Cloud AI vs self-hosted AI — cost, privacy, latency, and maintenance trade-offs.",
  },
  {
    slug: "chapter-3",
    title: "Understanding Proxmox",
    shortTitle: "Understanding Proxmox",
    number: "03",
    group: "Part I — Foundations",
    minutes: 25,
    description: "VMs, containers, storage, networking, and GPU passthrough — the virtualization layer Ollama runs on.",
  },
  {
    slug: "chapter-4",
    title: "Installing Ollama",
    shortTitle: "Installing Ollama",
    number: "04",
    group: "Part II — Hands-On Setup",
    minutes: 30,
    description: "Native Linux, Docker, LXC, and VM installs — step by step, every command explained.",
  },
  {
    slug: "chapter-5",
    title: "Downloading Models",
    shortTitle: "Downloading Models",
    number: "05",
    group: "Part II — Hands-On Setup",
    minutes: 22,
    description: "Model families, tags, sizing your hardware, and choosing the right model for the job.",
  },
  {
    slug: "chapter-6",
    title: "Using Ollama",
    shortTitle: "Using Ollama",
    number: "06",
    group: "Part II — Hands-On Setup",
    minutes: 28,
    description: "Every core command, Modelfiles, system prompts, parameters, streaming, and the REST API.",
  },
  {
    slug: "chapter-7",
    title: "Building an API",
    shortTitle: "Building an API",
    number: "07",
    group: "Part III — Building Products",
    minutes: 30,
    description: "A production-style Node.js + Express backend in front of Ollama.",
  },
  {
    slug: "chapter-8",
    title: "Flutter Integration",
    shortTitle: "Flutter Integration",
    number: "08",
    group: "Part III — Building Products",
    minutes: 30,
    description: "Connect a Flutter app to your API with streaming, chat UI, and markdown rendering.",
  },
  {
    slug: "chapter-9",
    title: "Building ByaheDVO AI",
    shortTitle: "ByaheDVO AI (RAG)",
    number: "09",
    group: "Part III — Building Products",
    minutes: 35,
    description: "Retrieval-Augmented Generation, vector search, and guardrails so the AI never hallucinates.",
  },
  {
    slug: "chapter-10",
    title: "Performance Optimization",
    shortTitle: "Performance Optimization",
    number: "10",
    group: "Part IV — Production",
    minutes: 22,
    description: "GPU acceleration, caching, concurrency, and benchmarking your deployment.",
  },
  {
    slug: "chapter-11",
    title: "Deployment",
    shortTitle: "Deployment",
    number: "11",
    group: "Part IV — Production",
    minutes: 25,
    description: "HTTPS, reverse proxies, Docker Compose, backups, and a production launch checklist.",
  },
  {
    slug: "chapter-12",
    title: "Advanced Topics",
    shortTitle: "Advanced Topics",
    number: "12",
    group: "Part IV — Production",
    minutes: 20,
    description: "Multi-model routing, vision & voice models, agents, tool calling, and fine-tuning.",
  },
  {
    slug: "final-project",
    title: "Final Project — ByaheDVO Assistant",
    shortTitle: "Final Project",
    number: "FP",
    group: "Final Project",
    minutes: 40,
    description: "Ship the complete architecture: Flutter app → Node API → Ollama → RAG knowledge base.",
  },
];

export const extraLinks = [
  { slug: "appendix", title: "Checklist", href: "/course/appendix" },
  { slug: "resources", title: "Resources & Glossary", href: "/course/resources" },
];

export function getLesson(slug: string) {
  return lessons.find((l) => l.slug === slug);
}

export function getAdjacent(slug: string) {
  const idx = lessons.findIndex((l) => l.slug === slug);
  return {
    prev: idx > 0 ? lessons[idx - 1] : null,
    next: idx >= 0 && idx < lessons.length - 1 ? lessons[idx + 1] : null,
  };
}
