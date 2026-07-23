"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, CheckCircle2, Circle, BookOpen, ListChecks, Library } from "lucide-react";
import { groups, lessons, extraLinks } from "@/lib/course-data";
import { useProgress } from "@/lib/progress-context";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { isComplete, percent, completedCount, totalCount } = useProgress();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggle = (g: string) => setCollapsed((c) => ({ ...c, [g]: !c[g] }));

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-foreground">Your progress</span>
          <span className="text-muted-foreground">
            {completedCount}/{totalCount}
          </span>
        </div>
        <Progress value={percent} />
        <p className="mt-2 text-xs text-muted-foreground">{percent}% complete</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        {groups.map((group) => {
          const groupLessons = lessons.filter((l) => l.group === group);
          const isCollapsed = collapsed[group];
          return (
            <div key={group} className="mb-2">
              <button
                onClick={() => toggle(group)}
                className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
              >
                {group}
                <ChevronRight
                  className={cn("h-3.5 w-3.5 transition-transform", !isCollapsed && "rotate-90")}
                />
              </button>
              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-1 space-y-0.5">
                      {groupLessons.map((l) => {
                        const href = `/course/${l.slug}`;
                        const active = pathname === href;
                        const done = isComplete(l.slug);
                        return (
                          <Link
                            key={l.slug}
                            href={href}
                            onClick={onNavigate}
                            className={cn(
                              "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                              active
                                ? "bg-primary/10 text-foreground"
                                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                            )}
                          >
                            {done ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                            ) : (
                              <Circle className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-muted-foreground/40")} />
                            )}
                            <span className={cn("flex-1 leading-tight", active && "font-medium")}>
                              {l.shortTitle}
                            </span>
                            {active && (
                              <motion.span
                                layoutId="sidebar-active"
                                className="h-4 w-0.5 rounded-full bg-gradient-to-b from-primary to-accent"
                              />
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        <div className="my-3 h-px bg-border" />
        <div className="space-y-0.5">
          {extraLinks.map((link) => {
            const active = pathname === link.href;
            const Icon = link.slug === "appendix" ? ListChecks : Library;
            return (
              <Link
                key={link.slug}
                href={link.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                  active ? "bg-primary/10 text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {link.title}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
