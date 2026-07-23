"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, CheckCircle2 } from "lucide-react";
import { getAdjacent, getLesson } from "@/lib/course-data";
import { useProgress } from "@/lib/progress-context";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function LessonHeader({
  slug,
  eyebrow,
}: {
  slug: string;
  eyebrow?: string;
}) {
  const lesson = getLesson(slug);
  if (!lesson) return null;
  return (
    <motion.header
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-8 border-b border-border pb-8"
    >
      <div className="mb-3 flex items-center gap-3 text-xs">
        <Badge variant="accent">Chapter {lesson.number}</Badge>
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="h-3.5 w-3.5" /> {lesson.minutes} min read
        </span>
        <span className="text-muted-foreground">·</span>
        <span className="text-muted-foreground">{lesson.group}</span>
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {lesson.title}
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{lesson.description}</p>
    </motion.header>
  );
}

export function LessonComplete({ slug }: { slug: string }) {
  const { isComplete, toggleLesson } = useProgress();
  const done = isComplete(slug);
  return (
    <div className="my-10">
      <button
        onClick={() => toggleLesson(slug)}
        className={cn(
          "flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed px-6 py-5 text-sm font-semibold transition-all",
          done
            ? "border-success/50 bg-success/10 text-success"
            : "border-border bg-card/40 text-muted-foreground hover:border-primary/50 hover:text-foreground"
        )}
      >
        <CheckCircle2 className={cn("h-5 w-5", done && "fill-success/20")} />
        {done ? "Lesson complete — nice work!" : "Mark this lesson as complete"}
      </button>
    </div>
  );
}

export function LessonNav({ slug }: { slug: string }) {
  const { prev, next } = getAdjacent(slug);
  return (
    <nav className="mt-12 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
      {prev ? (
        <Link
          href={`/course/${prev.slug}`}
          className="group flex flex-col rounded-xl border border-border bg-card/40 p-4 transition-colors hover:border-primary/40 hover:bg-muted/40"
        >
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> Previous
          </span>
          <span className="mt-1 font-medium text-foreground group-hover:text-accent">
            {prev.shortTitle}
          </span>
        </Link>
      ) : (
        <div />
      )}
      {next ? (
        <Link
          href={`/course/${next.slug}`}
          className="group flex flex-col items-end rounded-xl border border-border bg-card/40 p-4 text-right transition-colors hover:border-primary/40 hover:bg-muted/40"
        >
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            Next <ArrowRight className="h-3.5 w-3.5" />
          </span>
          <span className="mt-1 font-medium text-foreground group-hover:text-accent">
            {next.shortTitle}
          </span>
        </Link>
      ) : (
        <div />
      )}
    </nav>
  );
}

export function Summary({ points }: { points: string[] }) {
  return (
    <div className="my-8 rounded-2xl border border-border bg-gradient-to-br from-card/60 to-transparent p-6">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
        <span className="text-xl">📌</span> Chapter Summary
      </h3>
      <ul className="space-y-2.5">
        {points.map((p, i) => (
          <li key={i} className="flex gap-3 text-sm text-muted-foreground">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
