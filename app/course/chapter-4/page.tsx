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
import { StepIndicator } from "@/components/content/StepIndicator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 4" }]} />
      <LessonHeader slug="chapter-4" />

      <Section title="Four ways to install Ollama">
        <p>
          There is no single &quot;right&quot; install method — it depends on your Proxmox setup and
          whether you have a GPU. This chapter walks through all four, explains the trade-offs, and
          then does each one step by step. Every command is explained; nothing is assumed.
        </p>
        <ComparisonTable
          headers={["Method", "Effort", "Isolation", "GPU-friendly", "Best for"]}
          rows={[
            { label: "Native Linux", values: ["Easiest", "None", true, "A dedicated box or existing VM"] },
            { label: "Docker", values: ["Easy", "Good", true, "Clean, reproducible deploys"] },
            { label: "LXC container", values: ["Medium", "Strong", "partial", "Lightweight CPU inference"] },
            { label: "Full VM", values: ["Most", "Strongest", true, "GPU passthrough"] },
          ]}
        />
      </Section>

      <Section title="Method 1 — Native Linux (the one-liner)">
        <p>
          The fastest path. Ollama provides an official install script. Run this inside any Debian/
          Ubuntu guest (a VM or LXC you&apos;ve already created):
        </p>
        <CodeBlock
          lang="bash"
          filename="install-native.sh"
          code={`# Download and run the official installer
curl -fsSL https://ollama.com/install.sh | sh`}
        />
        <p>Line by line:</p>
        <ul>
          <li><code>curl</code> — a tool for downloading from URLs.</li>
          <li><code>-fsSL</code> — fail on errors, stay silent, show errors, follow redirects.</li>
          <li><code>| sh</code> — pipe the downloaded script into the shell to execute it.</li>
        </ul>
        <p>The installer detects your OS, installs the binary, and sets up a systemd service so Ollama starts on boot. Verify it worked:</p>
        <Terminal
          command="ollama --version"
          output="ollama version is 0.3.x"
        />
        <Callout type="warning" title="Piping curl to sh">
          <p>
            Running a remote script with <code>| sh</code> executes whatever the URL serves. It&apos;s
            fine for Ollama&apos;s official domain, but as a habit, download first and read it if you
            want to be cautious: <code>curl -fsSL https://ollama.com/install.sh -o install.sh</code>.
          </p>
        </Callout>
      </Section>

      <Section title="Method 2 — Docker">
        <p>
          Docker keeps Ollama and its data in a self-contained container — easy to update, move, or
          remove. Assuming Docker is already installed in your guest:
        </p>
        <Tabs defaultValue="cpu">
          <TabsList>
            <TabsTrigger value="cpu">CPU only</TabsTrigger>
            <TabsTrigger value="gpu">With NVIDIA GPU</TabsTrigger>
          </TabsList>
          <TabsContent value="cpu">
            <CodeBlock
              lang="bash"
              filename="docker-cpu.sh"
              code={`docker run -d \\
  -v ollama:/root/.ollama \\
  -p 11434:11434 \\
  --name ollama \\
  ollama/ollama`}
            />
          </TabsContent>
          <TabsContent value="gpu">
            <CodeBlock
              lang="bash"
              filename="docker-gpu.sh"
              code={`docker run -d \\
  --gpus=all \\
  -v ollama:/root/.ollama \\
  -p 11434:11434 \\
  --name ollama \\
  ollama/ollama`}
            />
          </TabsContent>
        </Tabs>
        <p>What each flag does:</p>
        <ul>
          <li><code>-d</code> — run detached (in the background).</li>
          <li><code>-v ollama:/root/.ollama</code> — persist downloaded models in a named volume so they survive restarts.</li>
          <li><code>-p 11434:11434</code> — map the container&apos;s port to the host so others can reach the API.</li>
          <li><code>--gpus=all</code> — expose all NVIDIA GPUs to the container (GPU tab only).</li>
        </ul>
        <p>Now run a model <em>inside</em> the container:</p>
        <Terminal command="docker exec -it ollama ollama run llama3.1:8b" output={`>>> Send a message (/? for help)`} />
      </Section>

      <Section title="Method 3 — LXC container (Proxmox)">
        <p>
          The lightweight favorite for CPU inference. You create a container from the Proxmox host
          shell, then install Ollama natively inside it.
        </p>
        <StepIndicator
          steps={[
            {
              title: "Create the LXC",
              content: (
                <CodeBlock
                  lang="bash"
                  filename="on the Proxmox host"
                  code={`# Create an unprivileged Ubuntu 22.04 container: 6 cores, 16GB RAM, 80GB disk
pct create 200 local:vztmpl/ubuntu-22.04-standard_amd64.tar.zst \\
  --hostname ollama \\
  --cores 6 --memory 16384 --swap 2048 \\
  --rootfs local-lvm:80 \\
  --net0 name=eth0,bridge=vmbr0,ip=dhcp \\
  --unprivileged 1 --features nesting=1`}
                />
              ),
            },
            {
              title: "Start & enter",
              content: (
                <Terminal command="pct start 200 && pct enter 200" output="root@ollama:~#" />
              ),
            },
            {
              title: "Install Ollama",
              content: (
                <CodeBlock
                  lang="bash"
                  filename="inside the container"
                  code={`apt update && apt install -y curl
curl -fsSL https://ollama.com/install.sh | sh`}
                />
              ),
            },
            {
              title: "Expose on the network",
              content: (
                <>
                  <p className="mb-2 text-sm text-muted-foreground">
                    By default Ollama only listens on localhost. To let your API/phone reach it, bind
                    to all interfaces:
                  </p>
                  <CodeBlock
                    lang="bash"
                    filename="set the host env var"
                    code={`systemctl edit ollama
# Add these lines in the editor:
[Service]
Environment="OLLAMA_HOST=0.0.0.0:11434"

# then reload
systemctl daemon-reload && systemctl restart ollama`}
                  />
                </>
              ),
            },
          ]}
        />
        <Callout type="tip" title="Even faster: community scripts">
          <p>
            The Proxmox VE Helper-Scripts project offers a one-command Ollama LXC installer. Great for
            convenience — but do the manual steps at least once so you understand what&apos;s
            happening under the hood.
          </p>
        </Callout>
      </Section>

      <Section title="Method 4 — Full VM (for GPU passthrough)">
        <p>
          If you have a GPU you want to dedicate to AI, a VM with PCI passthrough is the cleanest
          route. The high-level flow:
        </p>
        <ol>
          <li>Enable IOMMU in BIOS (Intel VT-d / AMD-Vi) and in the Proxmox kernel command line.</li>
          <li>Create an Ubuntu Server VM (plenty of RAM/disk).</li>
          <li>Add the GPU as a <strong>PCI device</strong> to the VM in Proxmox&apos;s hardware tab.</li>
          <li>Boot the VM, install NVIDIA drivers, then install Ollama with the native one-liner.</li>
        </ol>
        <CodeBlock
          lang="bash"
          filename="inside the VM — verify the GPU is visible"
          code={`# Confirm the passed-through GPU is detected
nvidia-smi

# Install Ollama — it auto-detects the GPU
curl -fsSL https://ollama.com/install.sh | sh

# Ollama will now use the GPU automatically
ollama run llama3.1:8b`}
        />
        <Callout type="danger" title="Common passthrough pitfalls">
          <p>
            Forgetting to enable IOMMU in BIOS; the host still grabbing the GPU (you must blacklist
            its driver on the host); and mismatched NVIDIA driver + CUDA versions. Check{" "}
            <code>nvidia-smi</code> inside the VM first — if it doesn&apos;t show the card, Ollama
            won&apos;t use it either.
          </p>
        </Callout>
      </Section>

      <Section title="Confirm everything works">
        <p>Whichever method you chose, this is the universal smoke test:</p>
        <Terminal
          command='curl http://localhost:11434/api/tags'
          output={`{"models":[{"name":"llama3.1:8b","size":4700000000, ...}]}`}
        />
        <p>
          A JSON response means the server is up and reachable. From another machine, swap{" "}
          <code>localhost</code> for the guest&apos;s LAN IP.
        </p>
      </Section>

      <Exercise
        title="Pick your method"
        solution={
          <>
            <p>
              <strong>No GPU, want it lightweight:</strong> Method 3 (LXC) — minimal overhead, boots
              in seconds, native install inside. <strong>Have an NVIDIA GPU:</strong> Method 4 (VM
              with passthrough) for full GPU speed, or Docker with <code>--gpus=all</code> if Docker
              is already set up in a GPU-enabled guest. <strong>Just experimenting on a spare
              laptop:</strong> Method 1 (native) is the quickest.
            </p>
          </>
        }
      >
        <p>
          You have a Proxmox host with a spare NVIDIA GPU and 64 GB RAM. You want the fastest possible
          inference with clean isolation. Which method do you choose, and what&apos;s the one BIOS
          setting you must not forget?
        </p>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "What does the -p 11434:11434 flag do in the Docker command?",
            options: [
              "Sets the number of CPU cores",
              "Maps the container's API port to the host so it's reachable",
              "Persists downloaded models",
              "Enables the GPU",
            ],
            answer: 1,
            explanation:
              "Port mapping exposes the container's internal port 11434 on the host, so external clients can reach the Ollama API.",
          },
          {
            question: "Why set OLLAMA_HOST=0.0.0.0:11434?",
            options: [
              "To make Ollama faster",
              "To let clients on other machines reach the server (not just localhost)",
              "To enable GPU support",
              "To reduce memory usage",
            ],
            answer: 1,
            explanation:
              "By default Ollama binds to localhost only. Binding to 0.0.0.0 makes it listen on all interfaces so your API and phone can connect over the LAN.",
          },
          {
            question: "For GPU passthrough into a VM, what must be enabled first?",
            options: [
              "Docker",
              "IOMMU (VT-d/AMD-Vi) in BIOS and the kernel",
              "A larger context window",
              "Swap space",
            ],
            answer: 1,
            explanation:
              "PCI/GPU passthrough requires IOMMU support enabled in both the motherboard BIOS and the Proxmox kernel command line.",
          },
        ]}
      />

      <Summary
        points={[
          "Four install methods: native (one-liner), Docker, LXC container, and a full VM.",
          "Native and Docker are quickest; LXC is lightweight; a VM is best for clean GPU passthrough.",
          "Persist models with a Docker volume; expose the API by setting OLLAMA_HOST=0.0.0.0:11434.",
          "GPU passthrough needs IOMMU enabled in BIOS + kernel, and the host GPU driver blacklisted.",
          "Smoke-test any install by hitting GET /api/tags — a JSON response means you're live.",
        ]}
      />

      <LessonComplete slug="chapter-4" />
      <LessonNav slug="chapter-4" />
    </article>
  );
}
