"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import { lessons } from "./course-data";

type ProgressState = Record<string, boolean>;

type ProgressContextValue = {
  completed: ProgressState;
  toggleLesson: (slug: string) => void;
  isComplete: (slug: string) => boolean;
  percent: number;
  completedCount: number;
  totalCount: number;
  earnedBadges: string[];
};

const STORAGE_KEY = "ollama-academy-progress-v1";

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [completed, setCompleted] = useState<ProgressState>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setCompleted(JSON.parse(raw));
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // ignore
    }
  }, [completed, hydrated]);

  const toggleLesson = useCallback((slug: string) => {
    setCompleted((prev) => ({ ...prev, [slug]: !prev[slug] }));
  }, []);

  const isComplete = useCallback(
    (slug: string) => Boolean(completed[slug]),
    [completed]
  );

  const totalCount = lessons.length;
  const completedCount = useMemo(
    () => lessons.filter((l) => completed[l.slug]).length,
    [completed]
  );
  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const earnedBadges = useMemo(() => {
    const badges: string[] = [];
    if (completed["intro"]) badges.push("Welcome Aboard");
    if (completed["chapter-4"]) badges.push("Ollama Installed");
    if (completed["chapter-6"]) badges.push("CLI Master");
    if (completed["chapter-9"]) badges.push("RAG Engineer");
    if (percent >= 50) badges.push("Halfway There");
    if (percent === 100) badges.push("Self-Hosted AI Architect");
    return badges;
  }, [completed, percent]);

  return (
    <ProgressContext.Provider
      value={{
        completed,
        toggleLesson,
        isComplete,
        percent,
        completedCount,
        totalCount,
        earnedBadges,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}
