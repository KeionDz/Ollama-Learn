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
  ExpandableNote,
  ComparisonTable,
  Term,
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";
import { TokenizerViz } from "@/components/diagrams/TokenizerViz";
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Brain, Zap, Cpu, HardDrive, MemoryStick } from "lucide-react";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 1" }]} />
      <LessonHeader slug="chapter-1" />

      <Section title="So, what actually is Ollama?">
        <p>
          <strong>Ollama</strong> is a free, open-source tool that lets you download and run large
          language models (LLMs) <em>on your own computer or server</em> with a single command.
          Think of it as the &quot;Docker for AI models&quot;: it packages a model, its weights, and
          its configuration into something you can <code>pull</code> and <code>run</code> instantly.
        </p>
        <p>
          Where a service like ChatGPT sends your text to a data center you don&apos;t control,
          Ollama runs the entire model locally. The same prompt, the same kind of answer — but the
          computation happens on hardware you own.
        </p>
      </Section>

      <Callout type="info" title="One-line mental model">
        <p>
          Ollama = a model registry + a runtime + a REST API, all in one binary. You pull a model,
          it serves it on <code>localhost:11434</code>, and anything can talk to it.
        </p>
      </Callout>

      <Section title="The building blocks — from the ground up">
        <p>
          Before we install anything, you need a handful of vocabulary. These terms come up in every
          chapter, so let&apos;s make them concrete. Hover any underlined term later in the course
          for a quick reminder.
        </p>

        <h3>LLM (Large Language Model)</h3>
        <p>
          An LLM is a very large neural network trained to predict the next piece of text. That&apos;s
          it — at its core, it repeatedly answers &quot;given everything so far, what comes
          next?&quot; Trained on enormous amounts of text, this simple objective produces models that
          can write code, answer questions, and hold a conversation.
        </p>

        <h3>Inference</h3>
        <p>
          <Term definition="The process of running a trained model to generate output. Training builds the model; inference uses it.">
            Inference
          </Term>{" "}
          is the act of <em>running</em> the model to produce an answer. Training (building the
          model) is done once by big labs; inference is what you do every time you chat. When people
          say &quot;the model is slow,&quot; they mean inference is slow.
        </p>

        <h3>Tokens</h3>
        <p>
          Models don&apos;t read words — they read <strong>tokens</strong>, which are chunks of text
          (roughly ¾ of a word on average). Both your input and the model&apos;s output are measured
          in tokens, and generation speed is quoted in <strong>tokens per second (tok/s)</strong>.
        </p>
        <TokenizerViz />

        <h3>Prompt</h3>
        <p>
          The <strong>prompt</strong> is the text you send in. It can include a system instruction
          (&quot;You are a helpful assistant&quot;), the conversation history, and the user&apos;s
          latest message. Everything the model knows about the current request lives in the prompt.
        </p>

        <h3>Context window</h3>
        <p>
          The <Term definition="The maximum number of tokens a model can consider at once, including both the prompt and the generated response.">context window</Term>{" "}
          is the model&apos;s short-term memory: the maximum number of tokens it can &quot;see&quot;
          at once. A 8K context window holds ~6,000 words of prompt + reply combined. Exceed it and
          the oldest tokens fall out of view — the model literally forgets the start of the
          conversation.
        </p>

        <FlowDiagram
          steps={[
            { icon: FileText, label: "Prompt (tokens in)", color: "#22d3ee" },
            { icon: Brain, label: "Model inference", color: "#a78bfa" },
            { icon: Zap, label: "Tokens out", color: "#34d399" },
          ]}
        />
      </Section>

      <Section title="Model size, parameters & quantization">
        <h3>Parameters</h3>
        <p>
          A model&apos;s size is measured in <strong>parameters</strong> — the tunable numbers
          learned during training. You&apos;ll see names like <code>llama3.1:8b</code> (8 billion
          parameters) or <code>qwen2.5:70b</code> (70 billion). More parameters generally means
          smarter answers, but also more RAM/VRAM and slower inference.
        </p>

        <h3>Quantization</h3>
        <p>
          Raw parameters are stored as high-precision numbers (16 bits each). <Term definition="Compressing model weights to fewer bits (e.g. 4-bit) to shrink memory use and speed up inference, with a small quality trade-off.">Quantization</Term>{" "}
          compresses them to fewer bits — commonly 4-bit — which shrinks the model dramatically with
          only a small quality loss. This is <em>the</em> trick that lets a 7B model run on a laptop.
        </p>
        <ComparisonTable
          headers={["Quantization", "Bits/weight", "Size (7B model)", "Quality", "Use when"]}
          rows={[
            { label: "Q8_0", values: ["8-bit", "~7.5 GB", "Highest", "You have lots of RAM/VRAM"] },
            { label: "Q5_K_M", values: ["5-bit", "~5.1 GB", "Very good", "Balanced default"] },
            { label: "Q4_K_M", values: ["4-bit", "~4.4 GB", "Good", "Recommended for most people"] },
            { label: "Q3_K_M", values: ["3-bit", "~3.3 GB", "Noticeably lower", "Very tight on memory"] },
          ]}
        />
        <Callout type="tip" title="Sensible default">
          <p>
            <strong>Q4_K_M</strong> is the sweet spot for self-hosting: roughly 60% smaller than
            full precision, with quality most people can&apos;t distinguish in everyday use.
          </p>
        </Callout>

        <h3>Embeddings</h3>
        <p>
          An <Term definition="A list of numbers (a vector) that represents the meaning of a piece of text, so similar meanings sit close together in vector space.">embedding</Term>{" "}
          is a numeric fingerprint of a piece of text — a long list of numbers that captures its
          <em> meaning</em>. Texts with similar meanings get similar embeddings. This is the
          foundation of the RAG system we build in Chapter 9, where we search a knowledge base by
          meaning rather than keywords.
        </p>
      </Section>

      <Section title="Hardware: CPU vs GPU, RAM vs VRAM">
        <p>
          This is where self-hosting gets real. Inference is heavy math, and <em>where</em> that math
          runs decides your speed.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 my-6">
          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <Cpu className="h-5 w-5 text-accent" />
              <h3 className="!mt-0 font-semibold text-foreground">CPU + RAM</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Works everywhere, no special hardware. Models load into system <strong>RAM</strong>.
              Fine for small models (1B–8B) but slow — expect a few tokens/second.
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              <h3 className="!mt-0 font-semibold text-foreground">GPU + VRAM</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Massively parallel. Models load into the GPU&apos;s dedicated <strong>VRAM</strong>.
              10–50× faster — the difference between a chatbot that feels instant and one that
              crawls.
            </p>
          </Card>
        </div>
        <Callout type="warning" title="VRAM is the real constraint">
          <p>
            The single most important number for GPU inference is <strong>VRAM</strong>. The whole
            model must fit in VRAM to run fast. A 7B model at Q4 needs ~5–6 GB; a 70B model needs
            ~40+ GB. If it doesn&apos;t fit, Ollama spills to system RAM and speed collapses.
          </p>
        </Callout>
        <ExpandableNote label="Rule of thumb: how much memory does a model need?">
          <p>
            Estimate memory (GB) ≈ parameters (billions) × bits-per-weight ÷ 8, plus ~20% overhead
            for the context. So a 8B model at 4-bit ≈ 8 × 4 ÷ 8 = 4 GB + overhead ≈{" "}
            <strong>~5 GB</strong>. Double it if you want headroom for a large context window.
          </p>
        </ExpandableNote>
      </Section>

      <Section title="How Ollama works, end to end">
        <p>
          When you run a model, Ollama does the following behind the scenes:
        </p>
        <Terminal
          command="ollama run llama3.1:8b"
          output={`pulling manifest
pulling 8934d96d3f08... 100%  ▕████████████▏ 4.7 GB
verifying sha256 digest
writing manifest
success
>>> Hello!
Hi there! How can I help you today?`}
        />
        <p>
          Step by step: (1) it checks whether the model is already downloaded; (2) if not, it{" "}
          <strong>pulls</strong> the layers from the Ollama registry; (3) it loads the weights into
          RAM or VRAM; (4) it starts a local <strong>REST API server</strong> on port{" "}
          <code>11434</code>; and (5) it streams tokens back to you as they&apos;re generated. That
          same API is what our Node.js backend will call later.
        </p>
        <CodeBlock
          lang="bash"
          filename="The API is always there"
          code={`# Anything can talk to the local server — even plain curl
curl http://localhost:11434/api/generate -d '{
  "model": "llama3.1:8b",
  "prompt": "Why is the sky blue?",
  "stream": false
}'`}
        />
      </Section>

      <Callout type="danger" title="Common beginner mistakes">
        <p>
          Downloading a 70B model onto a machine with 16 GB RAM (it won&apos;t fit); expecting GPU
          speed on a CPU-only box; and confusing <strong>RAM</strong> (system memory) with{" "}
          <strong>VRAM</strong> (GPU memory). Always check your hardware before picking a model size.
        </p>
      </Callout>

      <Exercise
        title="Estimate your model"
        challenge
        solution={
          <>
            <p>
              <strong>llama3.1:8b (Q4):</strong> ~5 GB for weights + context overhead ≈ 6–7 GB. On 16
              GB RAM that fits comfortably (leaving room for the OS). ✅
            </p>
            <p>
              <strong>qwen2.5:14b (Q4):</strong> ~14 × 4 ÷ 8 = 7 GB + overhead ≈ 9–10 GB. Still fits
              in 16 GB, but with less headroom — usable, just slower on CPU. ✅ (tight)
            </p>
            <p>
              A 70B model (~40 GB) would <strong>not</strong> fit — Ollama would fail to load it or
              run unusably slowly.
            </p>
          </>
        }
      >
        <p>
          <strong>Challenge:</strong> your friend has a GPU with 8 GB of VRAM. Which of the two
          models above will run <em>fast</em> (fully on the GPU), and which will spill to RAM?
        </p>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "What does 'inference' mean?",
            options: [
              "Training a model on new data",
              "Running a trained model to generate output",
              "Compressing a model's weights",
              "Downloading a model from the registry",
            ],
            answer: 1,
            explanation:
              "Inference is using an already-trained model to produce answers. Training is the separate, one-time process of building the model.",
          },
          {
            question: "Roughly how many words is 100 tokens?",
            options: ["~10 words", "~75 words", "~100 words", "~300 words"],
            answer: 1,
            explanation:
              "A common rule of thumb is 1 token ≈ 0.75 words, so 100 tokens ≈ 75 words.",
          },
          {
            question: "Why does quantization matter for self-hosting?",
            options: [
              "It makes the model more accurate",
              "It shrinks the model so it fits in less memory, with a small quality trade-off",
              "It speeds up training",
              "It increases the context window",
            ],
            answer: 1,
            explanation:
              "Quantization stores weights in fewer bits (e.g. 4-bit), dramatically reducing memory use so large models can run on modest hardware.",
          },
          {
            question: "The whole model runs fastest when it fits entirely in…",
            options: ["System RAM", "Disk", "VRAM (GPU memory)", "The context window"],
            answer: 2,
            explanation:
              "GPU inference is fast only when the full model fits in VRAM. If it spills to system RAM, speed drops sharply.",
          },
        ]}
      />

      <Summary
        points={[
          "Ollama runs LLMs locally with simple pull/run commands and exposes a REST API on port 11434.",
          "Models read tokens (~0.75 words each); the context window is their short-term memory limit.",
          "Model size is measured in parameters; quantization compresses weights to fit less memory.",
          "GPU + VRAM is far faster than CPU + RAM — and the model must fit in VRAM to stay fast.",
          "Embeddings turn text into meaning-vectors, the basis for the RAG system built later.",
        ]}
      />

      <LessonComplete slug="chapter-1" />
      <LessonNav slug="chapter-1" />
    </article>
  );
}
