"use client";
import { motion } from "framer-motion";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Library, ExternalLink, BookOpen } from "lucide-react";

const links: { category: string; items: { name: string; url: string; desc: string }[] }[] = [
  {
    category: "Official docs",
    items: [
      { name: "Ollama", url: "https://ollama.com", desc: "Download, docs, and the model library." },
      { name: "Ollama Model Library", url: "https://ollama.com/library", desc: "Every model, tag, and pull command." },
      { name: "Ollama API Reference", url: "https://github.com/ollama/ollama/blob/main/docs/api.md", desc: "Full REST API documentation." },
      { name: "Proxmox VE Docs", url: "https://pve.proxmox.com/pve-docs/", desc: "Official Proxmox administration guide." },
    ],
  },
  {
    category: "Tools you'll use",
    items: [
      { name: "Docker", url: "https://docs.docker.com", desc: "Containers and Docker Compose." },
      { name: "Nginx", url: "https://nginx.org/en/docs/", desc: "Reverse proxy configuration." },
      { name: "Certbot / Let's Encrypt", url: "https://certbot.eff.org", desc: "Free automated HTTPS certificates." },
      { name: "Flutter", url: "https://docs.flutter.dev", desc: "Cross-platform app framework docs." },
      { name: "Express", url: "https://expressjs.com", desc: "The Node.js web framework." },
    ],
  },
  {
    category: "RAG & vector search",
    items: [
      { name: "Qdrant", url: "https://qdrant.tech/documentation/", desc: "Production vector database." },
      { name: "Chroma", url: "https://docs.trychroma.com", desc: "Lightweight embeddings database." },
      { name: "pgvector", url: "https://github.com/pgvector/pgvector", desc: "Vector search inside Postgres." },
    ],
  },
];

const glossary: { term: string; def: string }[] = [
  { term: "LLM", def: "Large Language Model — a neural network trained to predict the next token of text." },
  { term: "Inference", def: "Running a trained model to generate output (as opposed to training it)." },
  { term: "Token", def: "A chunk of text (~0.75 words) the model reads and writes; speed is measured in tokens/second." },
  { term: "Context window", def: "The maximum number of tokens a model can consider at once, including prompt and reply." },
  { term: "Parameters", def: "The learned numbers in a model; size is quoted like 8b (8 billion)." },
  { term: "Quantization", def: "Compressing weights to fewer bits (e.g. 4-bit) to shrink memory use with minor quality loss." },
  { term: "Embedding", def: "A vector of numbers representing the meaning of text, enabling similarity search." },
  { term: "RAG", def: "Retrieval-Augmented Generation — grounding answers in retrieved real data to prevent hallucination." },
  { term: "VRAM", def: "A GPU's dedicated memory; a model must fit in VRAM to run at full GPU speed." },
  { term: "Modelfile", def: "A recipe (like a Dockerfile) that builds a custom model from a base + system prompt + parameters." },
  { term: "Hallucination", def: "When a model confidently states false information it was never given." },
  { term: "PCI/GPU passthrough", def: "Giving a VM direct, native access to a physical device such as a GPU." },
  { term: "Temperature", def: "A sampling setting controlling randomness; low = focused/factual, high = creative." },
  { term: "Streaming", def: "Sending tokens as they are generated for a live typewriter effect." },
];

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Resources" }]} />
      <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent">
            <Library className="h-6 w-6 text-white" />
          </span>
          <Badge variant="accent">Reference</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Resources & Glossary</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
          Bookmarks for going deeper, plus a quick-reference glossary of every key term from the
          course.
        </p>
      </motion.header>

      <section className="space-y-8">
        {links.map((group, gi) => (
          <motion.div
            key={group.category}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: gi * 0.05 }}
          >
            <h2 className="mb-3 text-lg font-semibold text-foreground">{group.category}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.items.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-card/40 p-4 transition-colors hover:border-primary/40 hover:bg-muted/40"
                >
                  <div>
                    <p className="font-medium text-foreground group-hover:text-accent">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                  <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
                </a>
              ))}
            </div>
          </motion.div>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
          <BookOpen className="h-5 w-5 text-accent" /> Glossary
        </h2>
        <Accordion type="multiple" className="space-y-2">
          {glossary.map((g) => (
            <AccordionItem key={g.term} value={g.term}>
              <AccordionTrigger>{g.term}</AccordionTrigger>
              <AccordionContent>{g.def}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </article>
  );
}
