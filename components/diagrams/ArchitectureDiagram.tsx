"use client";
import { motion } from "framer-motion";

const box = "rounded-xl border stroke-2";

export function ArchitectureDiagram() {
  const nodes = [
    { x: 30, y: 40, w: 150, h: 70, label: "Flutter App", sub: "Mobile UI", color: "#22d3ee" },
    { x: 30, y: 180, w: 150, h: 70, label: "Node.js API", sub: "Express + Auth", color: "#a78bfa" },
    { x: 260, y: 180, w: 150, h: 70, label: "Ollama Server", sub: "Proxmox VM/LXC", color: "#34d399" },
    { x: 490, y: 40, w: 150, h: 70, label: "Vector DB", sub: "Embeddings / RAG", color: "#fbbf24" },
    { x: 490, y: 180, w: 150, h: 70, label: "LLM Model", sub: "Llama / Qwen", color: "#f472b6" },
  ];
  const edges = [
    [105, 110, 105, 180],
    [180, 215, 260, 215],
    [410, 215, 490, 215],
    [335, 180, 520, 110],
  ];
  return (
    <div className="my-6 overflow-x-auto rounded-2xl border border-border bg-[#0b0b12] p-4">
      <svg viewBox="0 0 680 290" className="w-full min-w-[560px]">
        <defs>
          <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <path d="M0,0 L8,3 L0,6" fill="none" stroke="#6b7280" strokeWidth="1.5" />
          </marker>
        </defs>
        {edges.map((e, i) => (
          <motion.line
            key={i}
            x1={e[0]}
            y1={e[1]}
            x2={e[2]}
            y2={e[3]}
            stroke="#6b7280"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            markerEnd="url(#arrow)"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: i * 0.2 }}
          />
        ))}
        {nodes.map((n, i) => (
          <motion.g
            key={i}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.12 }}
          >
            <rect
              x={n.x}
              y={n.y}
              width={n.w}
              height={n.h}
              rx="12"
              fill={`${n.color}18`}
              stroke={n.color}
              strokeWidth="1.5"
            />
            <text x={n.x + n.w / 2} y={n.y + 30} textAnchor="middle" fill="#f8fafc" fontSize="15" fontWeight="600">
              {n.label}
            </text>
            <text x={n.x + n.w / 2} y={n.y + 50} textAnchor="middle" fill="#94a3b8" fontSize="11">
              {n.sub}
            </text>
          </motion.g>
        ))}
      </svg>
    </div>
  );
}
