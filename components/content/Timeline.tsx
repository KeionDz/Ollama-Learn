import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function Timeline({
  items,
}: {
  items: { icon: LucideIcon; title: string; description: string; badge?: string }[];
}) {
  return (
    <div className="relative my-6 space-y-8 pl-2">
      <div className="absolute left-[27px] top-2 bottom-2 w-px bg-gradient-to-b from-primary/50 via-border to-transparent" />
      {items.map((item, i) => {
        const Icon = item.icon;
        return (
          <div key={i} className="relative flex gap-4">
            <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-card glass">
              <Icon className="h-6 w-6 text-accent" />
            </div>
            <div className="pt-1.5">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-foreground">{item.title}</h4>
                {item.badge && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                    {item.badge}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
