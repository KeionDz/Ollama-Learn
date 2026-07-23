"use client";
import {
  LessonHeader,
  LessonComplete,
  LessonNav,
  Summary,
  Callout,
  Terminal,
  CodeBlock,
  Quiz,
  Exercise,
  ComparisonTable,
  ExpandableNote,
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 5" }]} />
      <LessonHeader slug="chapter-5" />

      <Section title="How model names work">
        <p>
          Every Ollama model has a name and a <strong>tag</strong>, written{" "}
          <code>family:tag</code>. The tag usually encodes the parameter count and sometimes the
          quantization:
        </p>
        <CodeBlock
          lang="bash"
          filename="anatomy of a model reference"
          code={`llama3.1:8b
#  │       │
#  │       └── tag: 8 billion parameters
#  └────────── family: Llama 3.1

qwen2.5:14b-instruct-q4_K_M
#  │      │    │        │
#  │      │    │        └── quantization
#  │      │    └── fine-tuned for instructions/chat
#  │      └── 14 billion parameters
#  └── family + version`}
        />
        <p>
          If you omit the tag (<code>ollama run llama3.1</code>), Ollama picks a sensible default
          (usually the 8B, Q4 instruct build). The <code>-instruct</code> variants are tuned to
          follow instructions and chat — that&apos;s what you almost always want.
        </p>
      </Section>

      <Section title="The major model families">
        <div className="my-6 grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <div className="mb-1 flex items-center gap-2">
              <h3 className="!mt-0 font-semibold text-foreground">Llama (Meta)</h3>
              <Badge variant="accent">All-rounder</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              The most popular open family. Strong general reasoning and chat. <code>llama3.1:8b</code>{" "}
              is the go-to default for most self-hosters.
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-1 flex items-center gap-2">
              <h3 className="!mt-0 font-semibold text-foreground">Qwen (Alibaba)</h3>
              <Badge variant="success">Multilingual</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Excellent at coding and non-English languages. <code>qwen2.5</code> comes in many sizes
              (0.5B → 72B), so it scales to almost any hardware.
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-1 flex items-center gap-2">
              <h3 className="!mt-0 font-semibold text-foreground">Mistral</h3>
              <Badge variant="default">Efficient</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Punchy performance per parameter. <code>mistral:7b</code> is fast and capable — a great
              lightweight workhorse.
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-1 flex items-center gap-2">
              <h3 className="!mt-0 font-semibold text-foreground">Gemma (Google)</h3>
              <Badge variant="warning">Compact</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Small and efficient. <code>gemma2:2b</code> runs well on modest hardware while staying
              coherent.
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-1 flex items-center gap-2">
              <h3 className="!mt-0 font-semibold text-foreground">Phi (Microsoft)</h3>
              <Badge variant="warning">Tiny but smart</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Small models trained on high-quality data. <code>phi3</code> punches above its weight
              for its size — ideal for edge devices.
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-1 flex items-center gap-2">
              <h3 className="!mt-0 font-semibold text-foreground">DeepSeek</h3>
              <Badge variant="default">Reasoning / code</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Strong at coding and step-by-step reasoning. <code>deepseek-r1</code> variants
              specialize in showing their work.
            </p>
          </Card>
        </div>
      </Section>

      <Section title="Sizing: RAM, speed & quality">
        <p>
          Bigger models are smarter but need more memory and run slower. Use this table to match a
          model to your hardware (figures are for Q4 quantization, approximate):
        </p>
        <ComparisonTable
          headers={["Size", "RAM/VRAM needed", "CPU speed", "Quality", "Good pick"]}
          rows={[
            { label: "1–3B", values: ["2–4 GB", "Fast", "Basic", "gemma2:2b, phi3"] },
            { label: "7–8B", values: ["6–8 GB", "Moderate", "Very good", "llama3.1:8b"] },
            { label: "13–14B", values: ["10–12 GB", "Slow on CPU", "Excellent", "qwen2.5:14b"] },
            { label: "30–34B", values: ["20–24 GB", "GPU recommended", "Great", "mixtral, qwen2.5:32b"] },
            { label: "70B+", values: ["40+ GB", "GPU required", "Best", "llama3.1:70b"] },
          ]}
        />
        <Callout type="tip" title="Start small, then scale up">
          <p>
            Begin with <code>llama3.1:8b</code>. If answers are good enough, stop — you&apos;ll get
            faster responses and lower resource use. Only reach for larger models when you hit a
            quality ceiling.
          </p>
        </Callout>
      </Section>

      <Section title="Pulling and inspecting models">
        <p>Download a model without running it:</p>
        <Terminal
          command="ollama pull llama3.1:8b"
          output={`pulling manifest
pulling 8934d96d3f08... 100%  ▕████████████▏ 4.7 GB
success`}
        />
        <p>See what you have and how much space they use:</p>
        <Terminal
          command="ollama list"
          output={`NAME              ID            SIZE      MODIFIED
llama3.1:8b       8934d96d3f08  4.7 GB    2 minutes ago
qwen2.5:14b       a1b2c3d4e5f6  9.0 GB    yesterday`}
        />
        <ExpandableNote label="How do I find a model's exact name?">
          <p>
            Browse the official library at <code>ollama.com/library</code>. Each model page lists its
            available tags (sizes and quantizations) and a one-line pull command. You can also pull
            community GGUF models from Hugging Face with{" "}
            <code>ollama pull hf.co/user/model-GGUF</code>.
          </p>
        </ExpandableNote>
      </Section>

      <Section title="Which model for ByaheDVO?">
        <p>
          Our assistant answers focused questions about jeepney routes, fares, and landmarks — it
          doesn&apos;t need to write essays or solve olympiad math. That means a mid-size, fast model
          paired with good retrieval (Chapter 9) beats a giant model with no grounding.
        </p>
        <Callout type="success" title="Recommended for the project">
          <p>
            <strong>llama3.1:8b</strong> for chat quality on modest hardware, plus{" "}
            <strong>nomic-embed-text</strong> for embeddings (RAG). If you have a strong GPU,{" "}
            <strong>qwen2.5:14b</strong> gives a noticeable quality bump.
          </p>
        </Callout>
      </Section>

      <Exercise
        title="Match the hardware"
        solution={
          <>
            <p>
              <strong>Raspberry Pi / 4 GB:</strong> a 1–3B model like <code>gemma2:2b</code> or{" "}
              <code>phi3:mini</code>. <strong>16 GB mini-PC, no GPU:</strong> <code>llama3.1:8b</code>{" "}
              (comfortable) or <code>qwen2.5:14b</code> (tight but usable). <strong>24 GB GPU:</strong>{" "}
              a 30–34B model runs fully on the GPU for great quality and speed — e.g.{" "}
              <code>qwen2.5:32b</code>.
            </p>
          </>
        }
      >
        <p>Recommend one model for each machine and say why:</p>
        <ul>
          <li>A Raspberry Pi with 4 GB RAM.</li>
          <li>A 16 GB mini-PC with no GPU.</li>
          <li>A desktop with a 24 GB VRAM GPU.</li>
        </ul>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "In llama3.1:8b, what does '8b' mean?",
            options: [
              "8-bit quantization",
              "8 billion parameters",
              "8 GB of RAM required",
              "Version 8",
            ],
            answer: 1,
            explanation:
              "The tag encodes the parameter count — 8 billion. Quantization, if shown, appears separately like q4_K_M.",
          },
          {
            question: "Why prefer '-instruct' model variants for a chatbot?",
            options: [
              "They are smaller",
              "They're tuned to follow instructions and hold conversations",
              "They don't need quantization",
              "They run only on GPU",
            ],
            answer: 1,
            explanation:
              "Instruct/chat-tuned models are fine-tuned to follow user instructions, which is exactly what a chatbot needs.",
          },
          {
            question: "What's the smarter strategy for choosing a model?",
            options: [
              "Always pick the biggest model available",
              "Start small and scale up only if quality is insufficient",
              "Only use 1B models",
              "Pick randomly",
            ],
            answer: 1,
            explanation:
              "Starting small keeps responses fast and resource use low; you only pay the cost of a bigger model when you actually need the extra quality.",
          },
        ]}
      />

      <Summary
        points={[
          "Model references are family:tag; tags encode parameter count and sometimes quantization.",
          "Key families: Llama (all-rounder), Qwen (multilingual/coding), Mistral (efficient), Gemma & Phi (compact), DeepSeek (reasoning).",
          "Match size to hardware: 7–8B for a typical 16 GB box; 30B+ needs a GPU.",
          "Use 'ollama pull' to download and 'ollama list' to see installed models and sizes.",
          "For ByaheDVO: llama3.1:8b for chat + an embedding model for RAG grounding.",
        ]}
      />

      <LessonComplete slug="chapter-5" />
      <LessonNav slug="chapter-5" />
    </article>
  );
}
