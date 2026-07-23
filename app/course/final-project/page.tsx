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
import { ArchitectureDiagram } from "@/components/diagrams/ArchitectureDiagram";
import { Timeline } from "@/components/content/Timeline";
import { Server, Box, Code2, Database, Smartphone, Rocket } from "lucide-react";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Final Project" }]} />
      <LessonHeader slug="final-project" />

      <Section title="Ship the complete ByaheDVO assistant">
        <p>
          This is the capstone. You&apos;ll assemble everything from the course into one working
          system: a Flutter app that talks to a Node.js API, which grounds a self-hosted Ollama model
          with a RAG knowledge base — all running on Proxmox. By the end you&apos;ll have a private,
          production-shaped AI assistant answering real transport questions.
        </p>
        <ArchitectureDiagram />
      </Section>

      <Section title="The build plan">
        <Timeline
          items={[
            {
              icon: Server,
              title: "1. Provision the AI server",
              description: "Create an LXC (or GPU VM) on Proxmox, install Ollama, expose it on the LAN with OLLAMA_HOST=0.0.0.0.",
              badge: "Ch. 3–4",
            },
            {
              icon: Box,
              title: "2. Pull the models",
              description: "ollama pull llama3.1:8b for chat and nomic-embed-text for embeddings.",
              badge: "Ch. 5",
            },
            {
              icon: Database,
              title: "3. Build the knowledge base",
              description: "Encode routes, fares, terminals, landmarks, transfers, and FAQ as chunks; embed them once at startup.",
              badge: "Ch. 9",
            },
            {
              icon: Code2,
              title: "4. Build the RAG API",
              description: "Node/Express: retrieve → ground → generate, with auth, rate limiting, streaming, and the refusal guardrail.",
              badge: "Ch. 7 + 9",
            },
            {
              icon: Smartphone,
              title: "5. Build the Flutter app",
              description: "Streaming chat UI with markdown, typing indicator, error states, and suggested prompts.",
              badge: "Ch. 8",
            },
            {
              icon: Rocket,
              title: "6. Deploy",
              description: "Docker Compose, Nginx + HTTPS, restart policies, backups, and the launch checklist.",
              badge: "Ch. 10–11",
            },
          ]}
        />
      </Section>

      <Section title="The API, assembled">
        <p>
          Here is the full request flow in one place — auth, retrieval, guardrail, and streaming
          generation working together. This ties Chapters 7, 9, and 10 into the real endpoint.
        </p>
        <CodeBlock
          lang="javascript"
          filename="server.js — the complete grounded endpoint"
          code={`import express from "express";
import cors from "cors";
import "dotenv/config";
import { buildIndex } from "./knowledge-base.js";
import { retrieve } from "./rag.js";

const app = express();
app.use(cors());
app.use(express.json());

const OLLAMA = process.env.OLLAMA_URL;
const MODEL = process.env.MODEL;

const SYSTEM = \`You are ByaheDVO Assistant for Davao City transport.
Answer ONLY from the CONTEXT. If it's not there, say you don't have
that route data. Refuse anything unrelated to transport.\`;

let INDEX = [];
buildIndex().then((idx) => { INDEX = idx; console.log("KB ready"); });

// auth
app.use("/api", (req, res, next) => {
  if (req.headers["x-api-key"] !== process.env.API_KEY)
    return res.status(401).json({ error: "Unauthorized" });
  next();
});

app.post("/api/chat/stream", async (req, res) => {
  try {
    const { messages } = req.body;
    const question = messages[messages.length - 1].content;

    // RAG: retrieve + guardrail
    const top = await retrieve(question, INDEX, 3);
    if (!top.length || top[0].score < 0.5) {
      return res.json({ reply: "I can only help with ByaheDVO transport questions." });
    }
    const context = top.map((t) => "- " + t.text).join("\\n");

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");

    const grounded = [
      { role: "system", content: SYSTEM + "\\n\\nCONTEXT:\\n" + context },
      ...messages,
    ];

    const r = await fetch(\`\${OLLAMA}/api/chat\`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, messages: grounded, stream: true }),
    });

    const reader = r.body.getReader();
    const dec = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      for (const line of dec.decode(value).split("\\n").filter(Boolean)) {
        const j = JSON.parse(line);
        if (j.message?.content)
          res.write(\`data: \${JSON.stringify({ token: j.message.content })}\\n\\n\`);
      }
    }
    res.write("data: [DONE]\\n\\n");
    res.end();
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: "AI service unavailable" });
  }
});

app.listen(process.env.PORT, () => console.log("ByaheDVO API up"));`}
        />
      </Section>

      <Section title="Test it end to end">
        <p>Verify each layer in order — never debug the whole stack at once:</p>
        <ol>
          <li><strong>Ollama:</strong> <code>curl .../api/tags</code> returns your models.</li>
          <li><strong>Retrieval:</strong> log the top chunks for a known question — are they right?</li>
          <li><strong>API:</strong> <code>curl</code> the stream endpoint with an API key — do tokens flow?</li>
          <li><strong>Guardrail:</strong> ask &quot;what&apos;s the weather?&quot; — does it refuse?</li>
          <li><strong>App:</strong> ask &quot;fare to Toril?&quot; in Flutter — does it stream the correct fare?</li>
        </ol>
        <Callout type="success" title="Definition of done">
          <p>
            The app answers real route/fare questions correctly with the typing effect, refuses
            off-topic questions, survives a server reboot (auto-restart), and runs over HTTPS. That&apos;s
            a complete, self-hosted AI assistant — built entirely by you.
          </p>
        </Callout>
      </Section>

      <Exercise
        title="Extend the assistant"
        challenge
        solution={
          <>
            <p>
              Add a <code>get_next_jeepney(terminal)</code> tool (Chapter 12) that queries a live
              schedule API, and register it in the <code>/api/chat</code> call with a{" "}
              <code>tools</code> array. When the model emits a tool call, run the function, feed the
              result back, and let it compose the final answer. This bridges static RAG (fares,
              routes) with live data (arrival times) — the natural next step for a real product.
            </p>
          </>
        }
      >
        <p>
          The current assistant handles static facts well. Design one concrete upgrade that adds{" "}
          <em>live</em> data (e.g. next jeepney arrival). Which chapter&apos;s technique do you use,
          and where does it plug into the API?
        </p>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "In the final API, what happens if retrieval returns nothing relevant?",
            options: [
              "The model guesses an answer",
              "The guardrail returns a polite refusal instead of calling the model",
              "The server crashes",
              "It retries forever",
            ],
            answer: 1,
            explanation:
              "If the top score is below the threshold, the code returns a refusal — preventing hallucination on unknown topics.",
          },
          {
            question: "Why test each layer in order rather than all at once?",
            options: [
              "It's required by Ollama",
              "To isolate where a failure occurs instead of guessing across the whole stack",
              "It makes the model faster",
              "To save disk space",
            ],
            answer: 1,
            explanation:
              "Verifying Ollama → retrieval → API → guardrail → app in sequence pinpoints exactly which layer is broken.",
          },
          {
            question: "What makes this assistant 'production-shaped'?",
            options: [
              "It uses the biggest possible model",
              "HTTPS, auth, streaming, a refusal guardrail, and auto-restart on reboot",
              "It runs only on the developer's laptop",
              "It has no error handling",
            ],
            answer: 1,
            explanation:
              "Security, reliability, grounded answers, and automatic recovery are what separate a demo from a deployable product.",
          },
        ]}
      />

      <Summary
        points={[
          "The capstone wires together Proxmox + Ollama + a RAG Node API + a Flutter app into one system.",
          "Build in order: provision server → pull models → knowledge base → RAG API → Flutter UI → deploy.",
          "The complete endpoint does auth → retrieve → guardrail → grounded streaming generation.",
          "Test each layer independently (Ollama, retrieval, API, guardrail, app) to isolate issues.",
          "Done means: correct grounded answers, off-topic refusal, HTTPS, and automatic restart — a real self-hosted assistant.",
        ]}
      />

      <LessonComplete slug="final-project" />
      <LessonNav slug="final-project" />
    </article>
  );
}
