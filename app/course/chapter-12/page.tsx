"use client";
import {
  LessonHeader,
  LessonComplete,
  LessonNav,
  Summary,
  Callout,
  CodeBlock,
  Quiz,
  Exercise,
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";
import { Card } from "@/components/ui/card";
import { Layers, Eye, Mic, Bot, Wrench, GitBranch } from "lucide-react";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 12" }]} />
      <LessonHeader slug="chapter-12" />

      <Section title="Where to go next">
        <p>
          You can now build and ship a grounded assistant. This chapter is a map of the frontier —
          capabilities that turn a chatbot into something more powerful. Each is a rabbit hole; the
          goal here is to know what exists and when to reach for it.
        </p>
      </Section>

      <Section title="Multiple models & model routing">
        <div className="my-6 grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <Layers className="mb-2 h-5 w-5 text-accent" />
            <h3 className="!mt-0 font-semibold text-foreground">Run several models</h3>
            <p className="text-sm text-muted-foreground">
              Ollama can hold multiple models loaded at once. Use a tiny fast model for simple
              queries and a big one only for hard ones.
            </p>
          </Card>
          <Card className="p-5">
            <GitBranch className="mb-2 h-5 w-5 text-primary" />
            <h3 className="!mt-0 font-semibold text-foreground">Model routing</h3>
            <p className="text-sm text-muted-foreground">
              A cheap classifier (or rules) decides which model handles each request — balancing cost,
              speed, and quality automatically.
            </p>
          </Card>
        </div>
        <CodeBlock
          lang="javascript"
          filename="simple router"
          code={`function pickModel(question) {
  // Short, factual → fast small model; complex → big model
  if (question.length < 60) return "gemma2:2b";
  if (/why|explain|compare|plan/i.test(question)) return "qwen2.5:14b";
  return "llama3.1:8b";
}`}
        />
      </Section>

      <Section title="Vision models">
        <p>
          <strong>Multimodal</strong> models like <code>llava</code> and <code>llama3.2-vision</code>{" "}
          accept images alongside text. For ByaheDVO, imagine a user photographing a jeepney signboard
          and asking &quot;where does this route go?&quot;
        </p>
        <CodeBlock
          lang="bash"
          filename="ask about an image"
          code={`ollama run llava "What route number is on this jeepney?" ./jeepney.jpg

# Or via API — pass base64 images in the messages
curl http://localhost:11434/api/chat -d '{
  "model": "llava",
  "messages": [{
    "role": "user",
    "content": "What does this sign say?",
    "images": ["<base64-encoded-image>"]
  }]
}'`}
        />
      </Section>

      <Section title="Voice: speech in, speech out">
        <div className="my-6 grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <Mic className="mb-2 h-5 w-5 text-success" />
            <h3 className="!mt-0 font-semibold text-foreground">Speech → text (STT)</h3>
            <p className="text-sm text-muted-foreground">
              Run <strong>Whisper</strong> locally to transcribe the user&apos;s voice, then feed the
              text to your assistant. Great for hands-free transit queries.
            </p>
          </Card>
          <Card className="p-5">
            <Bot className="mb-2 h-5 w-5 text-accent" />
            <h3 className="!mt-0 font-semibold text-foreground">Text → speech (TTS)</h3>
            <p className="text-sm text-muted-foreground">
              Pipe the reply through a local TTS engine (e.g. Piper) so the assistant talks back —
              fully offline, end to end.
            </p>
          </Card>
        </div>
        <Callout type="info" title="Ollama focuses on LLMs">
          <p>
            Ollama itself runs language and vision models; for voice you pair it with dedicated STT
            (Whisper) and TTS (Piper) tools. The pattern is the same: local models, glued by your API.
          </p>
        </Callout>
      </Section>

      <Section title="Agents & tool calling">
        <p>
          An <strong>agent</strong> is an LLM that can take actions — call functions, query APIs, do
          multi-step tasks — not just chat. <strong>Tool calling</strong> is the mechanism: you
          describe functions, the model decides which to call and with what arguments, your code runs
          them, and the result goes back to the model.
        </p>
        <CodeBlock
          lang="javascript"
          filename="the tool-calling loop"
          code={`const tools = [{
  type: "function",
  function: {
    name: "get_next_jeepney",
    description: "Get the next jeepney arrival time at a terminal",
    parameters: {
      type: "object",
      properties: { terminal: { type: "string" } },
      required: ["terminal"],
    },
  },
}];

// 1. Send question + tools -> model may return a tool_call
// 2. Your code runs get_next_jeepney("Bankerohan")
// 3. Send the result back -> model writes the final answer
const res = await fetch(\`\${OLLAMA}/api/chat\`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ model: "llama3.1:8b", messages, tools }),
});`}
        />
        <p>
          This is how you connect the assistant to <em>live</em> data (real-time arrivals, current
          fares) that RAG&apos;s static knowledge base can&apos;t provide.
        </p>
      </Section>

      <Section title="Fine-tuning (a brief overview)">
        <p>
          <strong>Fine-tuning</strong> continues training a base model on your own examples so it
          internalizes a style or domain. It&apos;s powerful but heavy — you need a dataset, a GPU,
          and an ML pipeline (LoRA/QLoRA are the efficient methods). You then convert the result to
          GGUF and import it into Ollama with a Modelfile.
        </p>
        <Callout type="warning" title="Fine-tuning is usually the wrong first tool">
          <p>
            For most needs — including ByaheDVO — <strong>RAG + a good system prompt beats
            fine-tuning</strong>: it&apos;s cheaper, updates instantly (just edit the data), and
            can&apos;t &quot;forget&quot; facts. Reach for fine-tuning only to teach a persistent{" "}
            <em>style</em> or <em>format</em>, not to add facts.
          </p>
        </Callout>
        <CodeBlock
          lang="dockerfile"
          filename="importing a fine-tuned GGUF"
          code={`FROM ./byahedvo-finetuned.gguf
SYSTEM "You are ByaheDVO Assistant."
PARAMETER temperature 0.3`}
        />
      </Section>

      <Section title="The future roadmap">
        <p>
          The self-hosted AI space moves fast. Trends worth watching: smaller models matching
          yesterday&apos;s giants (efficiency gains), longer context windows, better native tool use,
          and increasingly capable on-device models. The skills you built here — running models,
          grounding them with RAG, wiring them to apps — transfer directly as the models get better.
        </p>
      </Section>

      <Exercise
        title="RAG or fine-tune?"
        solution={
          <>
            <p>
              <strong>New fares every month:</strong> RAG — facts change often, so keep them in an
              editable knowledge base; fine-tuning would bake in stale numbers and need retraining
              each time. <strong>Always reply in a cheerful Davao-local tone:</strong> fine-tuning (or
              a strong system prompt) — that&apos;s a persistent <em>style</em>, not a fact, which is
              exactly what fine-tuning is good at. Best of both: fine-tune the tone, RAG the fares.
            </p>
          </>
        }
      >
        <p>For each requirement, choose RAG or fine-tuning and justify it:</p>
        <ul>
          <li>The assistant must reflect new fares that change every month.</li>
          <li>The assistant should always reply in a cheerful Davao-local tone.</li>
        </ul>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "What is model routing?",
            options: [
              "Sending all requests to the biggest model",
              "Choosing which model handles each request to balance cost, speed, and quality",
              "Connecting models over the network",
              "A type of fine-tuning",
            ],
            answer: 1,
            explanation:
              "Routing directs each query to an appropriate model — small/fast for easy ones, large for hard ones.",
          },
          {
            question: "What does tool calling let a model do?",
            options: [
              "Run faster",
              "Decide to call your functions/APIs to fetch live data or take actions",
              "Compress itself",
              "Render markdown",
            ],
            answer: 1,
            explanation:
              "Tool calling lets the model request that your code run a function, enabling access to live data and actions beyond static text.",
          },
          {
            question: "For adding frequently-changing facts, what's usually better than fine-tuning?",
            options: [
              "A bigger context window",
              "RAG with an editable knowledge base",
              "A higher temperature",
              "More GPUs",
            ],
            answer: 1,
            explanation:
              "RAG updates instantly by editing data and can't forget facts; fine-tuning bakes facts in and needs retraining to change them.",
          },
        ]}
      />

      <Summary
        points={[
          "Run multiple models and route requests to balance cost, speed, and quality.",
          "Vision models (llava, llama3.2-vision) accept images; pair Whisper (STT) + Piper (TTS) for voice.",
          "Agents use tool calling to fetch live data and take actions beyond static chat.",
          "Fine-tuning teaches style/format but is heavy — RAG + a good system prompt usually wins for facts.",
          "Your core skills — run, ground with RAG, wire to apps — carry forward as models keep improving.",
        ]}
      />

      <LessonComplete slug="chapter-12" />
      <LessonNav slug="chapter-12" />
    </article>
  );
}
