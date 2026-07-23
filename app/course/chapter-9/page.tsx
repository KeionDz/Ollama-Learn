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
  Term,
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import { MessageSquare, Search, Database, Cpu, ShieldCheck } from "lucide-react";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 9" }]} />
      <LessonHeader slug="chapter-9" />

      <Section title="The problem: models make things up">
        <p>
          If you ask a raw LLM &quot;how much is the jeepney fare from Bankerohan to Toril?&quot; it
          will <em>confidently invent</em> an answer — because it was never trained on ByaheDVO&apos;s
          actual routes. This is <strong>hallucination</strong>, and for a transport app it&apos;s
          unacceptable: wrong fares and fake routes destroy trust.
        </p>
        <p>
          The fix is <strong>Retrieval-Augmented Generation (RAG)</strong>: instead of relying on the
          model&apos;s memory, we look up the <em>real</em> answer from our own knowledge base and
          hand it to the model as context. The model&apos;s job shifts from &quot;recall facts&quot;
          to &quot;phrase the facts we just gave it.&quot;
        </p>
      </Section>

      <Section title="How RAG works">
        <FlowDiagram
          steps={[
            { icon: MessageSquare, label: "User question", color: "#22d3ee" },
            { icon: Search, label: "Embed + search", color: "#fbbf24" },
            { icon: Database, label: "Retrieve facts", color: "#34d399" },
            { icon: Cpu, label: "LLM grounds answer", color: "#f472b6" },
          ]}
        />
        <p>Four steps, every request:</p>
        <ol>
          <li>
            <strong>Embed the question</strong> — convert it to a vector (its meaning as numbers)
            using an embedding model.
          </li>
          <li>
            <strong>Similarity search</strong> — find the knowledge-base chunks whose vectors are
            closest to the question&apos;s vector.
          </li>
          <li>
            <strong>Build the prompt</strong> — inject those retrieved chunks into the system prompt
            as &quot;context you must use.&quot;
          </li>
          <li>
            <strong>Generate</strong> — the LLM answers <em>using only</em> that context.
          </li>
        </ol>
      </Section>

      <Section title="Embeddings & vector search">
        <p>
          An <Term definition="A numeric vector capturing the meaning of text, so similar meanings are near each other.">embedding</Term>{" "}
          turns text into a list of numbers. Similar meanings produce nearby vectors, so we can find
          &quot;relevant&quot; text by measuring distance. Ollama can generate embeddings too:
        </p>
        <CodeBlock
          lang="bash"
          filename="get an embedding from Ollama"
          code={`# Pull an embedding model first
ollama pull nomic-embed-text

curl http://localhost:11434/api/embeddings -d '{
  "model": "nomic-embed-text",
  "prompt": "fare from Bankerohan to Toril"
}'
# -> { "embedding": [0.021, -0.44, 0.13, ... ] }  (768 numbers)`}
        />
        <p>
          A <Term definition="A database that stores embeddings and finds the nearest vectors to a query vector quickly.">vector database</Term>{" "}
          stores these and finds nearest neighbors fast. For a small knowledge base you don&apos;t
          even need a dedicated DB — a cosine-similarity scan in memory works:
        </p>
        <CodeBlock
          lang="javascript"
          filename="rag.js — tiny in-memory vector store"
          code={`function cosineSim(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

async function embed(text) {
  const r = await fetch(\`\${OLLAMA}/api/embeddings\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "nomic-embed-text", prompt: text }),
  });
  return (await r.json()).embedding;
}

// knowledgeBase: [{ text, embedding }]
async function retrieve(question, knowledgeBase, k = 3) {
  const qVec = await embed(question);
  return knowledgeBase
    .map((chunk) => ({ ...chunk, score: cosineSim(qVec, chunk.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}`}
        />
        <Callout type="info" title="When to use a real vector DB">
          <p>
            The in-memory approach is perfect up to a few thousand chunks. Beyond that, use{" "}
            <strong>Qdrant</strong>, <strong>Chroma</strong>, or <strong>pgvector</strong> (Postgres)
            for fast indexed search.
          </p>
        </Callout>
      </Section>

      <Section title="Building the ByaheDVO knowledge base">
        <p>
          The knowledge base is just your real data, broken into small text chunks, each embedded
          once at startup. For ByaheDVO that&apos;s routes, fares, landmarks, terminals, transfers,
          and FAQ entries.
        </p>
        <CodeBlock
          lang="javascript"
          filename="knowledge-base.js"
          code={`export const documents = [
  { id: "route-toril", text: "Route 11 runs from Bankerohan Terminal to Toril via McArthur Highway. Fare: 15 pesos regular, 12 pesos for students and seniors." },
  { id: "route-buhangin", text: "Route 8 serves Buhangin from Roxas Avenue. Fare: 13 pesos. Operates 5am to 10pm." },
  { id: "terminal-bankerohan", text: "Bankerohan Terminal is the central jeepney hub in Davao City, near the public market. Most southbound routes start here." },
  { id: "landmark-sm", text: "For SM City Davao, take any Ecoland-bound jeepney and alight at Quimpo Boulevard. Fare: 12 pesos." },
  { id: "transfer-toril-sm", text: "To go from Toril to SM City: take Route 11 to Bankerohan, then transfer to an Ecoland jeepney. Total fare about 27 pesos." },
  { id: "faq-hours", text: "Most jeepneys in Davao operate from 5:00 AM to 10:00 PM. Fewer units run late at night." },
];

// At startup, embed every document once:
export async function buildIndex() {
  return Promise.all(
    documents.map(async (d) => ({ ...d, embedding: await embed(d.text) }))
  );
}`}
        />
      </Section>

      <Section title="The guardrail: refuse off-topic questions">
        <p>
          Two layers keep the assistant on-rails and hallucination-free. First, a strict{" "}
          <strong>system prompt</strong>. Second, a <strong>relevance check</strong> on the retrieval
          score — if nothing in the knowledge base is close enough, we refuse rather than guess.
        </p>
        <CodeBlock
          lang="javascript"
          filename="the grounded prompt"
          code={`const SYSTEM_PROMPT = \`
You are ByaheDVO Assistant. You ONLY answer questions about jeepney
routes, fares, landmarks, terminals, transfers, and app usage in
Davao City.

RULES:
1. Answer ONLY using the CONTEXT provided below.
2. If the context does not contain the answer, say:
   "I don't have that information in my route data."
3. NEVER invent routes, fares, or landmarks.
4. If the question is unrelated to Davao transport, reply:
   "I can only help with ByaheDVO transport questions."
\`;

async function answer(question, index) {
  const top = await retrieve(question, index, 3);

  // Relevance guardrail: if the best match is weak, refuse.
  if (top[0].score < 0.5) {
    return "I can only help with ByaheDVO transport questions.";
  }

  const context = top.map((t) => "- " + t.text).join("\\n");
  const messages = [
    { role: "system", content: SYSTEM_PROMPT + "\\n\\nCONTEXT:\\n" + context },
    { role: "user", content: question },
  ];

  const r = await fetch(\`\${OLLAMA}/api/chat\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, messages, stream: false }),
  });
  return (await r.json()).message.content;
}`}
        />
        <Callout type="success" title="Why this can't hallucinate a fare">
          <p>
            The model never sees the fare from training — it only sees the exact chunk we retrieved.
            If the fare isn&apos;t in the knowledge base, the rules force a &quot;don&apos;t
            know&quot; instead of a guess. Update fares by editing the data, not by retraining.
          </p>
        </Callout>
      </Section>

      <Section title="Function calling (a preview)">
        <p>
          For dynamic data — live jeepney locations, real-time fare updates — RAG isn&apos;t enough;
          you need <strong>function calling</strong>, where the model asks your code to run a
          function and return fresh data. Ollama supports tool calling on capable models:
        </p>
        <CodeBlock
          lang="javascript"
          filename="tool definition (concept)"
          code={`const tools = [{
  type: "function",
  function: {
    name: "get_fare",
    description: "Get the current fare between two Davao locations",
    parameters: {
      type: "object",
      properties: {
        from: { type: "string" },
        to: { type: "string" },
      },
      required: ["from", "to"],
    },
  },
}];
// The model returns which function to call + arguments;
// your code runs get_fare(from, to) and feeds the result back.`}
        />
        <p>We go deeper on tool calling and agents in Chapter 12.</p>
      </Section>

      <Exercise
        title="Trace a query"
        challenge
        solution={
          <>
            <p>
              <strong>&quot;How do I get from Toril to SM?&quot;</strong> → embed it → similarity
              search ranks <code>transfer-toril-sm</code> highest (score well above 0.5) → that chunk
              is injected as context → the model answers using it: take Route 11 to Bankerohan, then
              an Ecoland jeepney, ~27 pesos. Grounded and correct.
            </p>
            <p>
              <strong>&quot;What&apos;s the capital of France?&quot;</strong> → embed it → best score
              is far below 0.5 (nothing transport-related matches) → the relevance guardrail triggers
              → &quot;I can only help with ByaheDVO transport questions.&quot; No hallucination.
            </p>
          </>
        }
      >
        <p>
          Walk through what happens for each question, step by step, and state the final answer:
        </p>
        <ul>
          <li>&quot;How do I get from Toril to SM?&quot;</li>
          <li>&quot;What&apos;s the capital of France?&quot;</li>
        </ul>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "What problem does RAG solve?",
            options: [
              "Slow model downloads",
              "Hallucination — the model inventing facts it wasn't trained on",
              "High GPU cost",
              "Small context windows",
            ],
            answer: 1,
            explanation:
              "RAG grounds answers in retrieved real data, so the model states facts from your knowledge base instead of making them up.",
          },
          {
            question: "What does an embedding represent?",
            options: [
              "The model's weights",
              "The meaning of text as a vector of numbers",
              "A compressed image",
              "The API key",
            ],
            answer: 1,
            explanation:
              "Embeddings encode meaning as vectors so that similar texts are numerically close, enabling similarity search.",
          },
          {
            question: "How does the assistant avoid answering off-topic questions?",
            options: [
              "It uses a bigger model",
              "A strict system prompt plus a relevance-score guardrail that refuses weak matches",
              "It disconnects from the internet",
              "It lowers the temperature to 0",
            ],
            answer: 1,
            explanation:
              "The system prompt forbids off-topic answers, and if the top retrieval score is too low, the code refuses rather than guessing.",
          },
        ]}
      />

      <Summary
        points={[
          "Raw LLMs hallucinate facts they were never trained on — dangerous for a transport app.",
          "RAG retrieves real facts from your knowledge base and injects them as context before generation.",
          "Embeddings turn text into meaning-vectors; similarity search finds the most relevant chunks.",
          "A small in-memory cosine-similarity store works for thousands of chunks; use Qdrant/pgvector beyond that.",
          "A strict system prompt + a relevance-score guardrail make the assistant refuse off-topic or unknown queries instead of inventing answers.",
        ]}
      />

      <LessonComplete slug="chapter-9" />
      <LessonNav slug="chapter-9" />
    </article>
  );
}
