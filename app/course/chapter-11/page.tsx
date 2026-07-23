"use client";
import { useState } from "react";
import {
  LessonHeader,
  LessonComplete,
  LessonNav,
  Summary,
  Callout,
  CodeBlock,
  Terminal,
  Quiz,
  Exercise,
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";
import { Checkbox } from "@/components/ui/checkbox";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 11" }]} />
      <LessonHeader slug="chapter-11" />

      <Section title="From 'works on my LAN' to production">
        <p>
          So far everything runs on your local network over plain HTTP. Production means: encrypted
          traffic (HTTPS), a reverse proxy in front, automatic restarts, backups, and a way to update
          safely. Let&apos;s harden the stack.
        </p>
      </Section>

      <Section title="Reverse proxy + HTTPS with Nginx">
        <p>
          A <strong>reverse proxy</strong> sits in front of your Node API: it terminates HTTPS,
          forwards requests to your app, and hides internal ports. Nginx is the classic choice.
        </p>
        <CodeBlock
          lang="nginx"
          filename="/etc/nginx/sites-available/byahedvo"
          code={`server {
    listen 443 ssl;
    server_name api.byahedvo.com;

    ssl_certificate     /etc/letsencrypt/live/api.byahedvo.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.byahedvo.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;   # your Node API
        proxy_http_version 1.1;
        proxy_set_header Connection '';
        proxy_buffering off;                # important for streaming (SSE)
        proxy_read_timeout 300s;
    }
}

# Redirect http -> https
server {
    listen 80;
    server_name api.byahedvo.com;
    return 301 https://$host$request_uri;
}`}
        />
        <p>Get a free, auto-renewing certificate with Certbot (Let&apos;s Encrypt):</p>
        <Terminal
          command="sudo certbot --nginx -d api.byahedvo.com"
          output={`Congratulations! Your certificate and chain have been saved.
Certbot will auto-renew before expiry.`}
        />
        <Callout type="warning" title="Don't forget proxy_buffering off">
          <p>
            Nginx buffers responses by default, which <em>breaks streaming</em> — tokens arrive all
            at once instead of live. Turning buffering off for the API location preserves the
            typewriter effect.
          </p>
        </Callout>
      </Section>

      <Section title="Cloudflare in front (optional but recommended)">
        <p>
          Putting Cloudflare ahead of Nginx adds a CDN, DDoS protection, and hides your server&apos;s
          real IP. A <strong>Cloudflare Tunnel</strong> is especially handy for home labs — it exposes
          your API without opening any inbound ports on your router.
        </p>
        <CodeBlock
          lang="bash"
          filename="cloudflare tunnel (concept)"
          code={`# Install cloudflared, authenticate, then:
cloudflared tunnel create byahedvo
cloudflared tunnel route dns byahedvo api.byahedvo.com
cloudflared tunnel run byahedvo   # forwards to your local :3000`}
        />
      </Section>

      <Section title="Docker Compose: the whole stack in one file">
        <p>
          Compose declares Ollama and your API together, so the entire deployment is one{" "}
          <code>docker compose up</code>. This also gives you automatic restarts.
        </p>
        <CodeBlock
          lang="yaml"
          filename="docker-compose.yml"
          code={`services:
  ollama:
    image: ollama/ollama
    restart: unless-stopped
    volumes:
      - ollama:/root/.ollama
    # For GPU: uncomment the deploy block
    # deploy:
    #   resources:
    #     reservations:
    #       devices:
    #         - driver: nvidia
    #           count: all
    #           capabilities: [gpu]

  api:
    build: ./byahedvo-api
    restart: unless-stopped
    depends_on:
      - ollama
    environment:
      - OLLAMA_URL=http://ollama:11434
      - MODEL=llama3.1:8b
      - API_KEY=\${API_KEY}
    ports:
      - "3000:3000"

volumes:
  ollama:`}
        />
        <Callout type="tip" title="restart: unless-stopped = automatic startup">
          <p>
            This policy restarts containers after a crash <em>and</em> on server boot — so your AI
            comes back up automatically after a power cut or reboot. No manual intervention.
          </p>
        </Callout>
      </Section>

      <Section title="Backups & updates">
        <p>
          <strong>Backups:</strong> the two things worth backing up are your{" "}
          <strong>knowledge base / data</strong> and your <strong>config</strong> — not the models
          (those re-download). In Proxmox, schedule a snapshot/backup of the whole VM or LXC. For the
          data, a nightly copy of the volume is enough.
        </p>
        <CodeBlock
          lang="bash"
          filename="update workflow"
          code={`# Update Ollama itself
curl -fsSL https://ollama.com/install.sh | sh

# Update a model to the latest build
ollama pull llama3.1:8b

# Update the app stack
git pull && docker compose up -d --build`}
        />
        <Callout type="danger" title="Test updates before trusting them">
          <p>
            A new model version can subtly change answers. After any model update, re-run your quiz
            of known questions (fares, routes) to confirm the assistant still answers correctly before
            it hits users.
          </p>
        </Callout>
      </Section>

      <Section title="Production launch checklist">
        <div className="my-4 space-y-2.5 rounded-2xl border border-border bg-card/40 p-5">
          {[
            "HTTPS enabled with a valid, auto-renewing certificate",
            "API key auth enforced on every /api route",
            "Rate limiting active to prevent abuse",
            "proxy_buffering off so streaming works through Nginx",
            "restart: unless-stopped for automatic recovery",
            "Nightly backups of data + config (Proxmox snapshot)",
            "Health check endpoint monitored (uptime alerting)",
            "Logs shipped somewhere you can actually read them",
            "Known-answer tests pass after every model/app update",
            "OLLAMA_HOST not exposed directly to the public internet",
          ].map((item) => (
            <ChecklistRow key={item} label={item} />
          ))}
        </div>
      </Section>

      <Exercise
        title="Spot the streaming bug"
        solution={
          <>
            <p>
              The culprit is Nginx <strong>response buffering</strong>, which is on by default. Nginx
              collects the whole response before sending it to the client, so all tokens arrive at
              once. Fix: add <code>proxy_buffering off;</code> (and often{" "}
              <code>proxy_cache off;</code>) to the API <code>location</code> block. The app code is
              fine.
            </p>
          </>
        }
      >
        <p>
          After deploying behind Nginx, streaming stopped working — replies appear all at once instead
          of word-by-word, even though it worked on localhost. Your app code didn&apos;t change.
          What&apos;s wrong, and what&apos;s the one-line fix?
        </p>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "What is the main job of a reverse proxy like Nginx here?",
            options: [
              "To train the model",
              "To terminate HTTPS and forward requests to your app while hiding internal ports",
              "To store conversation history",
              "To generate embeddings",
            ],
            answer: 1,
            explanation:
              "A reverse proxy handles TLS and routes external HTTPS traffic to your internal app, keeping backend ports private.",
          },
          {
            question: "Why set 'restart: unless-stopped' in Docker Compose?",
            options: [
              "To make the model smaller",
              "So containers restart after crashes and on server boot (automatic startup)",
              "To disable logging",
              "To enable GPU",
            ],
            answer: 1,
            explanation:
              "It ensures your services recover automatically after a crash or reboot without manual intervention.",
          },
          {
            question: "Which does NOT need backing up?",
            options: [
              "Your knowledge base / data",
              "Your configuration",
              "The downloaded model weights (they re-download)",
              "Your API keys/secrets",
            ],
            answer: 2,
            explanation:
              "Models can simply be re-pulled from the registry, so they're not worth backing up — your data, config, and secrets are.",
          },
        ]}
      />

      <Summary
        points={[
          "Put a reverse proxy (Nginx) in front of your API to terminate HTTPS and hide internal ports.",
          "Get free auto-renewing certs with Certbot; remember proxy_buffering off so streaming survives.",
          "Cloudflare (or a Tunnel) adds CDN, DDoS protection, and no-open-ports exposure for home labs.",
          "Docker Compose declares Ollama + API together; restart: unless-stopped gives automatic recovery.",
          "Back up data and config (not models); test known answers after every update; work the launch checklist.",
        ]}
      />

      <LessonComplete slug="chapter-11" />
      <LessonNav slug="chapter-11" />
    </article>
  );
}

function ChecklistRow({ label }: { label: string }) {
  const [checked, setChecked] = useState(false);
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm text-muted-foreground">
      <Checkbox checked={checked} onCheckedChange={setChecked} />
      <span className={checked ? "line-through opacity-60" : ""}>{label}</span>
    </label>
  );
}
