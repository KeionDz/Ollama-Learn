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
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 6" }]} />
      <LessonHeader slug="chapter-6" />

      <Section title="The command cheat sheet">
        <p>
          Ollama&apos;s CLI is small and consistent. Here&apos;s the whole surface you&apos;ll use
          day to day — then we&apos;ll dig into the interesting ones.
        </p>
        <CodeBlock
          lang="bash"
          filename="ollama commands"
          code={`ollama run <model>      # chat with a model (downloads if missing)
ollama pull <model>     # download a model
ollama list             # list installed models
ollama ps               # show running models + memory use
ollama rm <model>       # delete a model
ollama cp <a> <b>       # copy/rename a model
ollama create <name>    # build a custom model from a Modelfile
ollama show <model>     # show a model's details and parameters
ollama serve            # start the API server manually`}
        />
      </Section>

      <Section title="run, list, pull, remove">
        <p>Interactive chat — type <code>/bye</code> to exit, <code>/?</code> for help:</p>
        <Terminal
          command="ollama run llama3.1:8b"
          output={`>>> What is a jeepney?
A jeepney is a popular mode of public transport in the
Philippines, known for its colorful decorations...
>>> /bye`}
        />
        <p>One-shot (no interactive session) — pass the prompt as an argument:</p>
        <Terminal command={`ollama run llama3.1:8b "Summarize what Ollama does in one sentence."`} />
        <p>Free up disk by removing a model you no longer need:</p>
        <Terminal command="ollama rm qwen2.5:14b" output="deleted 'qwen2.5:14b'" />
      </Section>

      <Section title="Custom models with a Modelfile">
        <p>
          A <strong>Modelfile</strong> is like a Dockerfile for models. It starts from a base model
          and layers on a system prompt and parameters, producing a new named model you can{" "}
          <code>run</code> like any other. This is how we&apos;ll bake ByaheDVO&apos;s personality
          and rules directly into a model.
        </p>
        <CodeBlock
          lang="dockerfile"
          filename="Modelfile"
          code={`FROM llama3.1:8b

# System prompt: defines the assistant's role and rules
SYSTEM """
You are ByaheDVO Assistant, a helpful guide for public
transport in Davao City. You only answer questions about
jeepney routes, fares, landmarks, terminals, and app usage.
If asked about anything else, politely refuse and steer the
user back to transport topics.
"""

# Parameters
PARAMETER temperature 0.3
PARAMETER num_ctx 4096`}
        />
        <p>Build and run it:</p>
        <Terminal
          command="ollama create byahedvo -f Modelfile"
          output={`transferring model data
creating new layer sha256:...
success`}
        />
        <Terminal command={`ollama run byahedvo "How much is the fare to Toril?"`} />
      </Section>

      <Section title="Key parameters explained">
        <div className="my-2">
          <ExpandableNote label="temperature — creativity vs precision">
            <p>
              Controls randomness. <code>0.0</code> = deterministic, focused, repeatable (great for
              factual assistants like ByaheDVO). <code>1.0+</code> = creative, varied, less
              predictable (good for brainstorming). We use <code>0.3</code> to keep answers accurate.
            </p>
          </ExpandableNote>
          <ExpandableNote label="num_ctx — context window size">
            <p>
              How many tokens the model can consider. Larger holds more conversation/history but uses
              more memory. <code>4096</code> is a reasonable default; raise it if you feed long
              documents.
            </p>
          </ExpandableNote>
          <ExpandableNote label="top_p & top_k — sampling controls">
            <p>
              Fine-grained knobs on which candidate tokens are considered. Most people leave these at
              defaults and only tune <code>temperature</code>.
            </p>
          </ExpandableNote>
        </div>
      </Section>

      <Section title="The REST API — the important part">
        <p>
          Everything the CLI does, the API does too — and this is what your Node.js backend will call.
          Two endpoints matter most: <code>/api/generate</code> (single prompt) and{" "}
          <code>/api/chat</code> (multi-turn with roles).
        </p>
        <Tabs defaultValue="generate">
          <TabsList>
            <TabsTrigger value="generate">/api/generate</TabsTrigger>
            <TabsTrigger value="chat">/api/chat</TabsTrigger>
            <TabsTrigger value="stream">Streaming</TabsTrigger>
          </TabsList>
          <TabsContent value="generate">
            <CodeBlock
              lang="bash"
              filename="single completion"
              code={`curl http://localhost:11434/api/generate -d '{
  "model": "llama3.1:8b",
  "prompt": "What is a jeepney?",
  "stream": false
}'`}
            />
            <p className="prose-academy text-sm">Response includes a <code>response</code> field with the full text.</p>
          </TabsContent>
          <TabsContent value="chat">
            <CodeBlock
              lang="bash"
              filename="conversation with roles"
              code={`curl http://localhost:11434/api/chat -d '{
  "model": "llama3.1:8b",
  "messages": [
    { "role": "system", "content": "You are a transport guide." },
    { "role": "user", "content": "How do I get to Toril?" }
  ],
  "stream": false
}'`}
            />
            <p className="prose-academy text-sm">
              The <code>messages</code> array carries the conversation. Send the whole history each
              turn — the server is stateless.
            </p>
          </TabsContent>
          <TabsContent value="stream">
            <CodeBlock
              lang="bash"
              filename="stream tokens as they generate"
              code={`curl http://localhost:11434/api/chat -d '{
  "model": "llama3.1:8b",
  "messages": [{ "role": "user", "content": "Explain fares." }],
  "stream": true
}'
# Returns newline-delimited JSON objects, one token chunk each:
# {"message":{"role":"assistant","content":"A "},"done":false}
# {"message":{"role":"assistant","content":"jeepney "},"done":false}
# ... {"done":true}`}
            />
          </TabsContent>
        </Tabs>
        <Callout type="info" title="Streaming = the typewriter effect">
          <p>
            With <code>&quot;stream&quot;: true</code>, Ollama sends tokens as they&apos;re generated
            instead of waiting for the full answer. That&apos;s what powers the &quot;typing&quot;
            animation in chat apps — and it makes responses <em>feel</em> instant even when the full
            answer takes seconds.
          </p>
        </Callout>
      </Section>

      <Section title="Troubleshooting common errors">
        <ExpandableNote label='"connection refused" on port 11434'>
          <p>
            The server isn&apos;t running or isn&apos;t reachable. Check <code>systemctl status
            ollama</code>, and if connecting from another machine, ensure{" "}
            <code>OLLAMA_HOST=0.0.0.0:11434</code> and the firewall allows the port.
          </p>
        </ExpandableNote>
        <ExpandableNote label='"model requires more system memory than is available"'>
          <p>
            The model is too big for your RAM/VRAM. Use a smaller model or a heavier quantization
            (e.g. Q4 instead of Q8), or add more memory to the guest.
          </p>
        </ExpandableNote>
        <ExpandableNote label="Responses are extremely slow">
          <p>
            You&apos;re likely on CPU, or the model spilled out of VRAM into RAM. Run{" "}
            <code>ollama ps</code> to check, pick a smaller model, or enable GPU acceleration
            (Chapter 10).
          </p>
        </ExpandableNote>
      </Section>

      <Exercise
        title="Build your own model"
        challenge
        solution={
          <>
            <p>Create a file named <code>Modelfile</code>:</p>
            <CodeBlock
              lang="dockerfile"
              code={`FROM llama3.1:8b
SYSTEM """You are a pirate. Answer every question in pirate speak, but keep the facts correct."""
PARAMETER temperature 0.8`}
            />
            <p>Then: <code>ollama create pirate -f Modelfile</code> and{" "}
            <code>ollama run pirate &quot;What is Ollama?&quot;</code>. A higher temperature (0.8) suits
            a playful persona.</p>
          </>
        }
      >
        <p>
          Write a Modelfile that turns <code>llama3.1:8b</code> into a pirate that still gives correct
          answers. Which parameter should you raise to make it more playful, and to what value? Then
          give the two commands to build and run it.
        </p>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "What is a Modelfile?",
            options: [
              "A downloaded model's weights",
              "A recipe that builds a custom model from a base + system prompt + parameters",
              "A log file",
              "The Ollama config file",
            ],
            answer: 1,
            explanation:
              "Like a Dockerfile, a Modelfile declares a base model (FROM), a SYSTEM prompt, and PARAMETERs, producing a new named model.",
          },
          {
            question: "For a factual assistant, what temperature is appropriate?",
            options: ["Low (e.g. 0.2–0.3)", "High (e.g. 1.2)", "Exactly 1.0", "It has no effect"],
            answer: 0,
            explanation:
              "Low temperature makes output focused and repeatable — ideal when you want accurate, consistent answers.",
          },
          {
            question: "What does 'stream: true' change in an API call?",
            options: [
              "It uses a bigger model",
              "It sends tokens incrementally as they're generated (typewriter effect)",
              "It disables the system prompt",
              "It caches the response",
            ],
            answer: 1,
            explanation:
              "Streaming returns partial output token-by-token, enabling the live typing effect and making responses feel faster.",
          },
        ]}
      />

      <Summary
        points={[
          "Core commands: run, pull, list, ps, rm, cp, create, show, serve.",
          "A Modelfile bakes a base model + system prompt + parameters into a reusable custom model.",
          "temperature controls creativity (low = factual); num_ctx sets the context window size.",
          "The REST API exposes /api/generate (single) and /api/chat (multi-turn); the server is stateless.",
          "stream: true delivers tokens live for the typewriter effect used in chat UIs.",
        ]}
      />

      <LessonComplete slug="chapter-6" />
      <LessonNav slug="chapter-6" />
    </article>
  );
}
