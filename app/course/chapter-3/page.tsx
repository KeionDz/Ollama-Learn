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
  Term,
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";
import { Card } from "@/components/ui/card";
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import { Server, Box, Network, HardDrive, Cpu, Layers } from "lucide-react";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 3" }]} />
      <LessonHeader slug="chapter-3" />

      <Section title="What is Proxmox, and why here?">
        <p>
          <strong>Proxmox VE</strong> (Virtual Environment) is a free, open-source platform that
          turns one physical server into many isolated virtual computers. It&apos;s the foundation
          hobbyists and small businesses use to run a whole homelab on a single box: a media server,
          a database, a firewall — and, for us, an Ollama AI server — all side by side, each
          isolated from the others.
        </p>
        <p>
          Running Ollama inside Proxmox (rather than bare on the host) gives you{" "}
          <strong>snapshots</strong> (roll back a bad change instantly), <strong>isolation</strong>{" "}
          (a crash in one service doesn&apos;t take down the others), and easy <strong>backups</strong>{" "}
          of the entire AI environment as one unit.
        </p>
      </Section>

      <Section title="Virtual Machines vs Containers">
        <p>
          Proxmox gives you two ways to carve up your server. Understanding the difference decides
          how you&apos;ll install Ollama in the next chapter.
        </p>
        <div className="my-6 grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <Server className="h-5 w-5 text-primary" />
              <h3 className="!mt-0 font-semibold text-foreground">Virtual Machine (VM)</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              A fully simulated computer with its own kernel and OS. Heaviest but most isolated — and
              the only clean option for <strong>GPU passthrough</strong>. In Proxmox these are managed
              with <code>qm</code>.
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <Box className="h-5 w-5 text-accent" />
              <h3 className="!mt-0 font-semibold text-foreground">LXC Container</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              A lightweight, isolated Linux environment that shares the host kernel. Boots in seconds,
              uses far less RAM. Great for CPU inference. Managed with <code>pct</code>.
            </p>
          </Card>
        </div>
        <ComparisonTable
          headers={["Aspect", "VM", "LXC Container", "Docker"]}
          rows={[
            { label: "Isolation", values: ["Strongest", "Strong", "Process-level"] },
            { label: "Overhead", values: ["High", "Very low", "Very low"] },
            { label: "Boot time", values: ["~30s", "~2s", "~1s"] },
            { label: "GPU passthrough", values: ["Cleanest", "Possible (fiddly)", "Via host GPU"] },
            { label: "Best for", values: ["GPU / full isolation", "Lightweight CPU", "App packaging"] },
          ]}
        />
        <ExpandableNote label="Where does Docker fit in?">
          <p>
            <strong>Docker</strong> is a container tool that runs <em>inside</em> a VM or LXC — it
            packages an app and its dependencies. You&apos;ll often run Docker inside a Proxmox VM to
            deploy Ollama&apos;s official container. So the layering can be: Proxmox host → VM →
            Docker → Ollama.
          </p>
        </ExpandableNote>
      </Section>

      <Section title="The four resources you allocate">
        <p>When you create a VM or container, you hand it a slice of the host&apos;s resources:</p>
        <div className="my-6 grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <Cpu className="mb-2 h-5 w-5 text-accent" />
            <h3 className="!mt-0 text-sm font-semibold text-foreground">CPU (cores)</h3>
            <p className="text-sm text-muted-foreground">
              How many virtual cores the guest gets. For CPU inference, more cores = faster token
              generation. Give Ollama most of your cores.
            </p>
          </Card>
          <Card className="p-5">
            <Layers className="mb-2 h-5 w-5 text-primary" />
            <h3 className="!mt-0 text-sm font-semibold text-foreground">RAM</h3>
            <p className="text-sm text-muted-foreground">
              Must exceed your model size plus overhead. Running an 8B model? Give the guest at least
              12–16 GB so it never swaps.
            </p>
          </Card>
          <Card className="p-5">
            <HardDrive className="mb-2 h-5 w-5 text-success" />
            <h3 className="!mt-0 text-sm font-semibold text-foreground">Disk</h3>
            <p className="text-sm text-muted-foreground">
              Models are big (4–40 GB each). Allocate generously — 60–100 GB — so you can hold several
              models without running out.
            </p>
          </Card>
          <Card className="p-5">
            <Network className="mb-2 h-5 w-5 text-warning" />
            <h3 className="!mt-0 text-sm font-semibold text-foreground">Network (bridge)</h3>
            <p className="text-sm text-muted-foreground">
              A <Term definition="A virtual switch (usually vmbr0) that connects your VMs/containers to your real LAN so they get their own IP address.">bridge</Term>{" "}
              (usually <code>vmbr0</code>) puts the guest on your LAN with its own IP, so your API and
              phone can reach it.
            </p>
          </Card>
        </div>
      </Section>

      <Section title="Storage & networking, briefly">
        <p>
          <strong>Storage:</strong> Proxmox supports several backends. For a homelab, an{" "}
          <code>LVM-Thin</code> or <code>ZFS</code> pool on an SSD is ideal — fast model loading and
          cheap snapshots. Put your model disk on an SSD, not a spinning HDD, or load times will
          crawl.
        </p>
        <p>
          <strong>Bridge networking:</strong> think of <code>vmbr0</code> as a virtual network switch
          built into Proxmox. Each guest plugs into it and appears on your home network as a normal
          device — so from your phone you can hit <code>http://192.168.1.50:11434</code> and reach
          Ollama directly.
        </p>
      </Section>

      <Section title="PCI & GPU passthrough">
        <p>
          By default, a VM can&apos;t see the host&apos;s GPU. <strong>PCI passthrough</strong> hands
          a physical device (like your graphics card) directly to one VM, so the guest gets full,
          native access. <Term definition="A special case of PCI passthrough that gives a virtual machine direct, exclusive access to a physical GPU for fast inference.">GPU passthrough</Term>{" "}
          is exactly this for a GPU — and it&apos;s how you get fast, VRAM-accelerated inference
          inside a VM.
        </p>
        <FlowDiagram
          steps={[
            { icon: Server, label: "Proxmox Host", color: "#a78bfa" },
            { icon: Cpu, label: "PCI Passthrough", color: "#fbbf24" },
            { icon: Box, label: "Ollama VM", color: "#34d399" },
          ]}
        />
        <Callout type="warning" title="GPU passthrough has prerequisites">
          <p>
            You need a CPU/motherboard that supports <strong>IOMMU</strong> (Intel VT-d or AMD-Vi),
            it enabled in BIOS, and the right kernel flags. It&apos;s the most advanced Proxmox topic
            — but once configured, a passed-through GPU makes inference 10–50× faster. If you have no
            GPU, an LXC container with CPU inference is perfectly fine to start.
          </p>
        </Callout>
      </Section>

      <Section title="How Ollama fits inside Proxmox">
        <p>Putting it together, a typical layout looks like this:</p>
        <ul>
          <li>
            <strong>Proxmox host</strong> — your physical server, managing all resources.
          </li>
          <li>
            <strong>An LXC or VM</strong> — dedicated to AI, given plenty of RAM/CPU (and a
            passed-through GPU if you have one).
          </li>
          <li>
            <strong>Ollama</strong> — installed inside that guest, serving models on port 11434.
          </li>
          <li>
            <strong>Bridge networking</strong> — so your Node.js API and Flutter app can reach it over
            the LAN.
          </li>
        </ul>
        <Callout type="tip" title="Recommended starter setup">
          <p>
            No GPU? Create an <strong>LXC container</strong> with 6 cores, 16 GB RAM, 80 GB SSD disk
            on <code>vmbr0</code>. Have a GPU? Create a <strong>VM</strong> with GPU passthrough
            instead. We&apos;ll do both in Chapter 4.
          </p>
        </Callout>
      </Section>

      <Exercise
        title="Plan your guest"
        solution={
          <>
            <p>
              A reasonable answer: <strong>LXC container</strong> (lighter, faster to boot, no GPU to
              pass through), <strong>6 cores</strong>, <strong>16 GB RAM</strong> (comfortably above
              an 8B model&apos;s ~6 GB), <strong>80 GB SSD disk</strong> (room for 3–4 models), on{" "}
              <strong>vmbr0</strong> so it gets a LAN IP. If you later add a GPU, you&apos;d migrate to
              a VM for clean passthrough.
            </p>
          </>
        }
      >
        <p>
          You have a mini-PC: 8-core CPU, 32 GB RAM, 512 GB SSD, no dedicated GPU. You want to run
          <code> llama3.1:8b</code>. Decide: VM or LXC? How many cores, how much RAM, how much disk,
          and which network bridge?
        </p>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "What's the key difference between a VM and an LXC container?",
            options: [
              "VMs are always faster",
              "A VM has its own kernel/OS; an LXC shares the host kernel and is lighter",
              "LXC can't access the network",
              "They are the same thing",
            ],
            answer: 1,
            explanation:
              "VMs virtualize a whole machine (own kernel), giving strong isolation; LXC containers share the host kernel, making them far lighter and faster to boot.",
          },
          {
            question: "What does GPU passthrough enable?",
            options: [
              "Sharing one GPU across all containers equally",
              "Giving a VM direct, native access to a physical GPU for fast inference",
              "Emulating a GPU in software",
              "Backing up the GPU driver",
            ],
            answer: 1,
            explanation:
              "GPU passthrough (a form of PCI passthrough) hands the physical GPU to one VM, enabling fast VRAM-accelerated inference.",
          },
          {
            question: "Why put the model disk on an SSD?",
            options: [
              "SSDs use less electricity",
              "Models are large; SSDs make loading them into memory much faster",
              "Proxmox requires SSDs",
              "It increases the context window",
            ],
            answer: 1,
            explanation:
              "Models are multi-gigabyte files. On a slow HDD, loading them takes a long time; an SSD makes model loads fast.",
          },
        ]}
      />

      <Summary
        points={[
          "Proxmox VE turns one server into many isolated VMs and containers, with snapshots and backups.",
          "VMs have their own kernel (heaviest, best for GPU passthrough); LXC containers share the host kernel (lightweight).",
          "You allocate four things to a guest: CPU cores, RAM, disk, and bridge networking (vmbr0 for a LAN IP).",
          "GPU/PCI passthrough gives a VM native GPU access for fast inference, but needs IOMMU support.",
          "A good starter: an LXC (or GPU VM) with generous RAM and SSD disk, running Ollama on port 11434.",
        ]}
      />

      <LessonComplete slug="chapter-3" />
      <LessonNav slug="chapter-3" />
    </article>
  );
}
