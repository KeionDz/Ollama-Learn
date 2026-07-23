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
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 10" }]} />
      <LessonHeader slug="chapter-10" />

      <Section title="Make it fast, then keep it fast">
        <p>
          A working assistant is one thing; a <em>snappy</em> one that serves many users is another.
          This chapter covers the levers that matter most, roughly in order of impact.
        </p>
      </Section>

      <Section title="1. GPU acceleration (the biggest lever)">
        <p>
          Moving from CPU to GPU is a 10–50× speedup. Confirm Ollama is actually using the GPU:
        </p>
        <Terminal
          command="ollama ps"
          output={`NAME          ID            SIZE     PROCESSOR    UNTIL
llama3.1:8b   8934d96d3f08  6.2 GB   100% GPU     4 minutes from now`}
        />
        <p>
          <code>100% GPU</code> is what you want. If it says <code>CPU</code> or splits{" "}
          <code>48%/52% CPU/GPU</code>, the model is too big for VRAM — use a smaller model or heavier
          quantization so it fits entirely.
        </p>
        <Callout type="tip" title="Keep models warm">
          <p>
            Set <code>OLLAMA_KEEP_ALIVE=30m</code> so a model stays loaded in memory between requests
            instead of reloading each time (which costs seconds). For an always-on service, use{" "}
            <code>-1</code> to keep it loaded indefinitely.
          </p>
        </Callout>
      </Section>

      <Section title="2. Caching">
        <p>
          Many questions repeat (&quot;what&apos;s the fare to Toril?&quot;). Cache answers keyed by a
          hash of the prompt so identical questions skip inference entirely.
        </p>
        <CodeBlock
          lang="javascript"
          filename="response cache"
          code={`const cache = new Map();

async function cachedAnswer(question) {
  const key = question.toLowerCase().trim();
  if (cache.has(key)) return cache.get(key);      // instant
  const reply = await answer(question);           // slow path
  cache.set(key, reply);
  return reply;
}`}
        />
        <p>
          Also cache <strong>embeddings</strong>: your knowledge-base chunks never change between
          restarts, so embed them once and persist to disk instead of re-embedding on every boot.
        </p>
      </Section>

      <Section title="3. Prompt & context optimization">
        <ul>
          <li>
            <strong>Shorter prompts = faster.</strong> Every token in the prompt is processed before
            generation starts. Trim verbose system prompts and retrieve only the top 3–4 chunks, not
            20.
          </li>
          <li>
            <strong>Right-size num_ctx.</strong> A huge context window uses more memory and slows
            things down. Only raise it when you genuinely feed long inputs.
          </li>
          <li>
            <strong>Stream everything.</strong> Streaming doesn&apos;t make generation faster, but it
            makes it <em>feel</em> instant because the user sees words immediately.
          </li>
        </ul>
      </Section>

      <Section title="4. Concurrency & load balancing">
        <p>
          Ollama handles parallel requests, tunable via environment variables:
        </p>
        <CodeBlock
          lang="bash"
          filename="concurrency settings"
          code={`# How many requests to run in parallel against one model
OLLAMA_NUM_PARALLEL=4

# How many different models to keep loaded at once
OLLAMA_MAX_LOADED_MODELS=2`}
        />
        <ComparisonTable
          headers={["Setting", "Effect", "Trade-off"]}
          rows={[
            { label: "OLLAMA_NUM_PARALLEL", values: ["Serve N users at once", "Each needs its own VRAM slice"] },
            { label: "OLLAMA_MAX_LOADED_MODELS", values: ["Keep multiple models hot", "Uses more memory"] },
            { label: "OLLAMA_KEEP_ALIVE", values: ["Avoid reload latency", "Holds memory when idle"] },
          ]}
        />
        <p>
          For heavy traffic, run <strong>multiple Ollama instances</strong> (even on multiple
          machines) behind a load balancer (Nginx round-robin), and let your Node API distribute
          requests across them.
        </p>
      </Section>

      <Section title="5. Monitoring & benchmarking">
        <p>
          You can&apos;t optimize what you don&apos;t measure. Ollama returns timing data in every
          non-streamed response:
        </p>
        <CodeBlock
          lang="javascript"
          filename="read the metrics"
          code={`const data = await ollamaRes.json();
console.log({
  totalMs: data.total_duration / 1e6,
  promptTokens: data.prompt_eval_count,
  outputTokens: data.eval_count,
  tokPerSec: data.eval_count / (data.eval_duration / 1e9),
});`}
        />
        <p>
          Track <strong>tokens/second</strong>, <strong>time-to-first-token</strong>, and{" "}
          <strong>requests/minute</strong> over time. A sudden tok/s drop usually means a model
          slipped out of VRAM or you&apos;re CPU-bound.
        </p>
        <Callout type="danger" title="Common mistake: benchmarking cold">
          <p>
            The <em>first</em> request after loading a model includes load time and looks
            artificially slow. Always warm up the model, then benchmark steady-state performance.
          </p>
        </Callout>
      </Section>

      <Exercise
        title="Diagnose the slowdown"
        solution={
          <>
            <p>
              Run <code>ollama ps</code>. If it shows <code>CPU</code> or a CPU/GPU split, the model
              no longer fits in VRAM — likely because a second, larger model got loaded and pushed it
              out, or <code>OLLAMA_MAX_LOADED_MODELS</code> is too high for your VRAM. Fix: reduce
              loaded models, use a smaller/quantized model, or add VRAM. Also confirm{" "}
              <code>OLLAMA_KEEP_ALIVE</code> so it isn&apos;t reloading each request.
            </p>
          </>
        }
      >
        <p>
          Your assistant was fast this morning but is now crawling at ~2 tok/s. What&apos;s the first
          command you run, what are you looking for, and what are the likely causes?
        </p>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "What does '100% GPU' in `ollama ps` tell you?",
            options: [
              "The GPU is broken",
              "The model is running entirely on the GPU (ideal)",
              "The model is using 100% of CPU",
              "The model failed to load",
            ],
            answer: 1,
            explanation:
              "It means the whole model fits in VRAM and runs on the GPU — the fastest configuration.",
          },
          {
            question: "Why cache embeddings for your knowledge base?",
            options: [
              "They change every request",
              "The chunks don't change, so embedding them once avoids repeated work on every boot",
              "It improves model accuracy",
              "It's required by Ollama",
            ],
            answer: 1,
            explanation:
              "Knowledge-base text is static, so its embeddings can be computed once and reused, saving startup time.",
          },
          {
            question: "What does OLLAMA_KEEP_ALIVE do?",
            options: [
              "Keeps the model loaded in memory to avoid reload latency",
              "Increases the context window",
              "Enables streaming",
              "Restarts Ollama periodically",
            ],
            answer: 0,
            explanation:
              "It controls how long a model stays resident after use, avoiding the seconds-long reload cost on the next request.",
          },
        ]}
      />

      <Summary
        points={[
          "GPU acceleration is the single biggest speedup — confirm '100% GPU' with `ollama ps`.",
          "Cache repeated answers and persist knowledge-base embeddings so you don't recompute them.",
          "Keep prompts and context lean; stream output so responses feel instant.",
          "Tune OLLAMA_NUM_PARALLEL and MAX_LOADED_MODELS for concurrency; load-balance across instances at scale.",
          "Measure tokens/sec, time-to-first-token, and RPM; benchmark warm, never cold.",
        ]}
      />

      <LessonComplete slug="chapter-10" />
      <LessonNav slug="chapter-10" />
    </article>
  );
}
