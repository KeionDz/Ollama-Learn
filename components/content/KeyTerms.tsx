import { Tooltip } from "@/components/ui/tooltip";

export function Term({
  children,
  definition,
}: {
  children: React.ReactNode;
  definition: string;
}) {
  return (
    <Tooltip content={definition}>
      <span className="cursor-help border-b border-dashed border-accent/60 text-accent">
        {children}
      </span>
    </Tooltip>
  );
}
