"use client";
import {
  LessonHeader,
  LessonComplete,
  LessonNav,
  Summary,
  Callout,
  Quiz,
  Exercise,
  ComparisonTable,
  ExpandableNote,
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";
import { Card } from "@/components/ui/card";
import { Cloud, Server, DollarSign, Lock, Gauge, Wrench } from "lucide-react";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 2" }]} />
      <LessonHeader slug="chapter-2" />

      <Section title="Two ways to get AI into your product">
        <p>
          Every AI feature you&apos;ve ever used runs one of two ways: it calls a <strong>cloud
          API</strong> (OpenAI, Google Gemini, Anthropic Claude), or it runs a model on{" "}
          <strong>infrastructure you control</strong> (self-hosted, e.g. Ollama). Neither is
          &quot;better&quot; universally — they trade off along a few axes, and this chapter gives
          you the judgment to choose.
        </p>
        <div className="my-6 grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <Cloud className="h-5 w-5 text-accent" />
              <h3 className="!mt-0 font-semibold text-foreground">Cloud AI</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              You send text to a provider&apos;s servers and get an answer back. They own the
              hardware, the models, and the uptime. You pay per token.
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <Server className="h-5 w-5 text-primary" />
              <h3 className="!mt-0 font-semibold text-foreground">Self-hosted AI</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              You run the model yourself with a tool like Ollama. You own the hardware and the data.
              You pay for electricity and your time.
            </p>
          </Card>
        </div>
      </Section>

      <Section title="The head-to-head comparison">
        <ComparisonTable
          headers={["Dimension", "Cloud AI", "Self-Hosted (Ollama)"]}
          rows={[
            { label: "Upfront cost", values: ["None", "Hardware purchase"] },
            { label: "Marginal cost per request", values: ["Per-token fee", "≈ electricity only"] },
            { label: "Privacy", values: [false, true] },
            { label: "Works offline / on LAN", values: [false, true] },
            { label: "Best-in-class model quality", values: [true, "partial"] },
            { label: "Zero maintenance", values: [true, false] },
            { label: "Scales instantly to millions", values: [true, "partial"] },
            { label: "No rate limits", values: [false, true] },
            { label: "Full control over the model", values: [false, true] },
          ]}
        />
      </Section>

      <Section title="Cost: the crossover point">
        <p>
          Cloud AI has zero upfront cost but charges per use; self-hosting has upfront hardware cost
          but near-zero marginal cost. There is a <strong>crossover volume</strong> above which
          self-hosting is cheaper.
        </p>
        <ExpandableNote label="A back-of-envelope example">
          <p>
            Suppose a cloud model costs ~$0.50 per million output tokens, and your app generates 300
            tokens per reply. That&apos;s ~$0.00015 per reply. A $700 mini-PC pays for itself at
            roughly <strong>4.6 million replies</strong> — ignoring electricity. If you serve a busy
            app, you cross that in months; for a hobby project, cloud may stay cheaper for years.
          </p>
          <p>
            The honest takeaway: self-hosting wins on cost at <strong>steady, high volume</strong> or
            when privacy/latency have their own value. It rarely wins on pure cost for low-traffic
            side projects.
          </p>
        </ExpandableNote>
      </Section>

      <Section title="Privacy, latency & maintenance">
        <div className="my-6 grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <Lock className="mb-2 h-5 w-5 text-success" />
            <h3 className="!mt-0 text-sm font-semibold text-foreground">Privacy</h3>
            <p className="text-sm text-muted-foreground">
              Self-hosted data never leaves your network — decisive for health, legal, or internal
              tools. Cloud means trusting a third party&apos;s policies.
            </p>
          </Card>
          <Card className="p-5">
            <Gauge className="mb-2 h-5 w-5 text-accent" />
            <h3 className="!mt-0 text-sm font-semibold text-foreground">Latency</h3>
            <p className="text-sm text-muted-foreground">
              On a LAN, self-hosted has no network round-trip. Cloud adds internet latency but runs
              on faster hardware — the winner depends on your setup.
            </p>
          </Card>
          <Card className="p-5">
            <Wrench className="mb-2 h-5 w-5 text-warning" />
            <h3 className="!mt-0 text-sm font-semibold text-foreground">Maintenance</h3>
            <p className="text-sm text-muted-foreground">
              Cloud is fully managed. Self-hosting means you patch the OS, update models, and handle
              outages. This is the real hidden cost.
            </p>
          </Card>
        </div>
        <Callout type="warning" title="The honest trade-off">
          <p>
            Self-hosting trades a recurring bill for recurring <em>responsibility</em>. You save
            money and gain privacy, but you become the ops team. Budget time, not just hardware.
          </p>
        </Callout>
      </Section>

      <Section title="When to use each">
        <Callout type="success" title="Choose self-hosted when…">
          <p>
            Data privacy is non-negotiable · you have steady high volume · you need offline / on-prem
            operation · you want no rate limits · you enjoy owning your stack. (ByaheDVO fits: a
            local-transport app that benefits from privacy, predictable cost, and LAN latency.)
          </p>
        </Callout>
        <Callout type="info" title="Choose cloud when…">
          <p>
            You need the absolute smartest model today · traffic is spiky or unpredictable · you
            can&apos;t staff ops · you&apos;re validating an idea and want zero setup. Many teams
            even use both — cloud for hard queries, self-hosted for the bulk.
          </p>
        </Callout>
      </Section>

      <Exercise
        title="Make the call"
        solution={
          <>
            <p>
              <strong>Clinic:</strong> self-hosted — patient data privacy alone justifies it,
              regardless of cost. <strong>Weekend demo:</strong> cloud — zero setup, negligible cost
              at low volume, and you want the best model to impress. <strong>10k-user app:</strong>{" "}
              likely self-hosted (or hybrid) — at that volume, per-token fees add up and predictable
              cost + latency matter.
            </p>
          </>
        }
      >
        <p>For each scenario, pick cloud or self-hosted and justify it in one sentence:</p>
        <ul>
          <li>A medical clinic summarizing patient notes.</li>
          <li>A weekend hackathon demo you&apos;ll throw away Monday.</li>
          <li>A 10,000-user production app with steady chat traffic.</li>
        </ul>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "What is the main recurring cost of self-hosting AI?",
            options: [
              "Per-token API fees",
              "Electricity and your maintenance time",
              "Model licensing fees",
              "Cloud storage",
            ],
            answer: 1,
            explanation:
              "Once you own the hardware, marginal cost is mostly electricity — plus the very real cost of your time maintaining it.",
          },
          {
            question: "Which is a decisive advantage of self-hosting?",
            options: [
              "Always having the single smartest model",
              "Zero maintenance",
              "Data never leaves your network (privacy)",
              "Instant scaling to millions of users",
            ],
            answer: 2,
            explanation:
              "Privacy is the standout: with self-hosting, prompts and data stay on infrastructure you control.",
          },
          {
            question: "Self-hosting tends to win on cost when…",
            options: [
              "Traffic is very low and occasional",
              "Volume is steady and high",
              "You only run it on weekends",
              "You need the newest cloud model",
            ],
            answer: 1,
            explanation:
              "Upfront hardware cost is amortized over many requests, so high steady volume is where self-hosting pulls ahead on price.",
          },
        ]}
      />

      <Summary
        points={[
          "AI reaches your product via cloud APIs or self-hosted models — each with clear trade-offs.",
          "Cloud: no upfront cost, per-token fees, fully managed, best model quality, but no privacy or offline use.",
          "Self-hosted: hardware upfront, near-zero marginal cost, full privacy and control, but you own maintenance.",
          "Cost favors self-hosting at steady high volume; cloud stays cheaper for low-traffic projects.",
          "Choose based on privacy needs, volume, latency, and whether you can staff ops — hybrids are common.",
        ]}
      />

      <LessonComplete slug="chapter-2" />
      <LessonNav slug="chapter-2" />
    </article>
  );
}
