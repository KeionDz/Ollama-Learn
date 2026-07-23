import { AlertTriangle, Info, Lightbulb, ShieldAlert, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const variants = {
  info: {
    icon: Info,
    cls: "border-accent/30 bg-accent/[0.07] text-accent",
    label: "Note",
  },
  tip: {
    icon: Lightbulb,
    cls: "border-success/30 bg-success/[0.07] text-success",
    label: "Tip",
  },
  warning: {
    icon: AlertTriangle,
    cls: "border-warning/30 bg-warning/[0.07] text-warning",
    label: "Warning",
  },
  danger: {
    icon: ShieldAlert,
    cls: "border-danger/30 bg-danger/[0.07] text-danger",
    label: "Common Mistake",
  },
  success: {
    icon: CheckCircle2,
    cls: "border-success/30 bg-success/[0.07] text-success",
    label: "Best Practice",
  },
};

export function Callout({
  type = "info",
  title,
  children,
}: {
  type?: keyof typeof variants;
  title?: string;
  children: React.ReactNode;
}) {
  const v = variants[type];
  const Icon = v.icon;
  return (
    <div className={cn("my-5 flex gap-3 rounded-xl border p-4", v.cls)}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="text-sm leading-relaxed">
        <p className="mb-1 font-semibold text-foreground">{title ?? v.label}</p>
        <div className="text-muted-foreground [&>p]:mb-0">{children}</div>
      </div>
    </div>
  );
}
