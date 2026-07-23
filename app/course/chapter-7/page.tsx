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
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import { Smartphone, Server, Cpu } from "lucide-react";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 7" }]} />
      <LessonHeader slug="chapter-7" />

      <Section title="Why put an API in front of Ollama?">
        <p>
          Ollama already has a REST API — so why build another one? Because you should{" "}
          <strong>never expose the raw Ollama server to the internet or to a mobile app</strong>.
          A backend of your own adds authentication, rate limiting, logging, error handling,
          conversation management, and — crucially for ByaheDVO — the RAG layer. It&apos;s the
          control plane between your users and the model.
        </p>
        <FlowDiagram
          steps={[
            { icon: Smartphone, label: "Flutter App", color: "#22d3ee" },
            { icon: Server, label: "Your Node API", color: "#a78bfa" },
            { icon: Cpu, label: "Ollama", color: "#34d399" },
          ]}
        />
      </Section>

      <Section title="Project setup">
        <CodeBlock
          lang="bash"
          filename="scaffold the backend"
          code={`mkdir byahedvo-api && cd byahedvo-api
npm init -y
npm install express cors dotenv
npm install -D nodemon
# create the entry file
touch server.js`}
        />
        <p>
          <code>express</code> is the web framework, <code>cors</code> lets your app call the API from
          another origin, and <code>dotenv</code> loads config (like the Ollama URL) from a{" "}
          <code>.env</code> file.
        </p>
        <CodeBlock
          lang="bash"
          filename=".env"
          code={`PORT=3000
OLLAMA_URL=http://localhost:11434
MODEL=llama3.1:8b
API_KEY=super-secret-change-me`}
        />
      </Section>

      <Section title="A minimal chat endpoint">
        <p>
          Start with the smallest thing that works: accept a message, forward it to Ollama, return
          the reply.
        </p>
        <CodeBlock
          lang="javascript"
          filename="server.js"
          code={`import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();
app.use(cors());
app.use(express.json());

const OLLAMA = process.env.OLLAMA_URL;
const MODEL = process.env.MODEL;

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  const ollamaRes = await fetch(\`\${OLLAMA}/api/chat\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: message }],
      stream: false,
    }),
  });

  const data = await ollamaRes.json();
  res.json({ reply: data.message.content });
});

app.listen(process.env.PORT, () =>
  console.log(\`API on port \${process.env.PORT}\`)
);`}
        />
        <Callout type="info" title="Add the run script">
          <p>
            In <code>package.json</code>, set <code>&quot;type&quot;: &quot;module&quot;</code> (for
            the <code>import</code> syntax) and a dev script:{" "}
            <code>&quot;dev&quot;: &quot;nodemon server.js&quot;</code>. Then <code>npm run dev</code>.
          </p>
        </Callout>
      </Section>

      <Section title="Streaming responses">
        <p>
          For the typewriter effect, stream Ollama&apos;s output straight through to the client using
          Server-Sent Events (SSE).
        </p>
        <CodeBlock
          lang="javascript"
          filename="streaming endpoint"
          code={`app.post("/api/chat/stream", async (req, res) => {
  const { messages } = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const ollamaRes = await fetch(\`\${OLLAMA}/api/chat\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, messages, stream: true }),
  });

  const reader = ollamaRes.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    for (const line of chunk.split("\\n").filter(Boolean)) {
      const json = JSON.parse(line);
      if (json.message?.content) {
        res.write(\`data: \${JSON.stringify({ token: json.message.content })}\\n\\n\`);
      }
    }
  }
  res.write("data: [DONE]\\n\\n");
  res.end();
});`}
        />
      </Section>

      <Section title="Conversation history">
        <p>
          Ollama is stateless — it remembers nothing between calls. To hold a conversation, the{" "}
          <em>client</em> (or your API) must send the full message history each turn. A simple
          in-memory store keyed by session ID works for a start:
        </p>
        <CodeBlock
          lang="javascript"
          filename="conversation store"
          code={`const conversations = new Map(); // sessionId -> messages[]

function getHistory(sessionId) {
  if (!conversations.has(sessionId)) {
    conversations.set(sessionId, [
      { role: "system", content: "You are ByaheDVO Assistant." },
    ]);
  }
  return conversations.get(sessionId);
}

// In the handler:
const history = getHistory(req.body.sessionId);
history.push({ role: "user", content: message });
// ... call Ollama with 'history' ...
history.push({ role: "assistant", content: reply });`}
        />
        <Callout type="warning" title="In-memory won't survive restarts">
          <p>
            A <code>Map</code> is fine for development, but conversations vanish when the server
            restarts and don&apos;t scale across multiple instances. In production, store history in
            Redis or a database.
          </p>
        </Callout>
      </Section>

      <Section title="Authentication, rate limiting & logging">
        <p>Three middlewares turn a toy into something you can safely expose.</p>
        <CodeBlock
          lang="javascript"
          filename="middleware.js"
          code={`// 1. API key auth — reject anyone without the right header
function auth(req, res, next) {
  if (req.headers["x-api-key"] !== process.env.API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// 2. Simple rate limit — max 20 requests/min per IP
const hits = new Map();
function rateLimit(req, res, next) {
  const ip = req.ip;
  const now = Date.now();
  const win = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (win.length >= 20) {
    return res.status(429).json({ error: "Too many requests" });
  }
  win.push(now);
  hits.set(ip, win);
  next();
}

// 3. Request logging
function logger(req, _res, next) {
  console.log(\`[\${new Date().toISOString()}] \${req.method} \${req.path}\`);
  next();
}

app.use(logger);
app.use("/api", auth, rateLimit);`}
        />
        <Callout type="danger" title="Common mistake: no error handling">
          <p>
            If Ollama is down or a model isn&apos;t loaded, <code>fetch</code> throws. Always wrap
            calls in <code>try/catch</code> and return a clean error — never let the whole process
            crash on one bad request.
          </p>
        </Callout>
        <CodeBlock
          lang="javascript"
          filename="error handling pattern"
          code={`app.post("/api/chat", auth, async (req, res) => {
  try {
    // ... call Ollama ...
    res.json({ reply });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(502).json({ error: "AI service unavailable" });
  }
});`}
        />
      </Section>

      <Exercise
        title="Add a health check"
        solution={
          <>
            <p>
              Add an unauthenticated endpoint that pings Ollama&apos;s <code>/api/tags</code> and
              reports status:
            </p>
            <CodeBlock
              lang="javascript"
              code={`app.get("/health", async (_req, res) => {
  try {
    const r = await fetch(\`\${OLLAMA}/api/tags\`);
    res.json({ status: "ok", ollama: r.ok });
  } catch {
    res.status(503).json({ status: "degraded", ollama: false });
  }
});`}
            />
            <p>Health checks let load balancers and monitoring know if the service is alive.</p>
          </>
        }
      >
        <p>
          Add a <code>GET /health</code> endpoint (no auth) that returns whether the API can reach
          Ollama. Why should this endpoint skip authentication and rate limiting?
        </p>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "Why build your own API instead of exposing Ollama directly?",
            options: [
              "Ollama has no API",
              "To add auth, rate limiting, logging, and the RAG layer as a control plane",
              "It makes the model smarter",
              "It's required by Flutter",
            ],
            answer: 1,
            explanation:
              "Your backend is the control plane: it secures, throttles, logs, and augments requests before they ever reach Ollama.",
          },
          {
            question: "How does a stateless Ollama 'remember' a conversation?",
            options: [
              "It stores history internally",
              "The client/API sends the full message history each turn",
              "It uses cookies",
              "It can't hold conversations",
            ],
            answer: 1,
            explanation:
              "Because Ollama keeps no state, you must resend the whole messages array (system + prior turns) on every request.",
          },
          {
            question: "What HTTP status should a rate limiter return when exceeded?",
            options: ["200 OK", "401 Unauthorized", "429 Too Many Requests", "500 Server Error"],
            answer: 2,
            explanation:
              "429 Too Many Requests is the standard status for rate-limit rejections.",
          },
        ]}
      />

      <Summary
        points={[
          "Never expose raw Ollama publicly — put your own Node.js/Express API in front as a control plane.",
          "A minimal endpoint forwards the user message to Ollama's /api/chat and returns the reply.",
          "Stream tokens to the client with Server-Sent Events for the typewriter effect.",
          "Ollama is stateless: resend the full message history (system + turns) each request.",
          "Add API-key auth, per-IP rate limiting, request logging, and try/catch error handling before shipping.",
        ]}
      />

      <LessonComplete slug="chapter-7" />
      <LessonNav slug="chapter-7" />
    </article>
  );
}
