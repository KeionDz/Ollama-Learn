import { cn } from "@/lib/utils";
import { Check, X, Minus } from "lucide-react";

type Cell = string | boolean | "partial";

export function ComparisonTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: { label: string; values: Cell[] }[];
}) {
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-muted/50">
            <th className="px-4 py-3 text-left font-semibold text-foreground">{headers[0]}</th>
            {headers.slice(1).map((h) => (
              <th key={h} className="px-4 py-3 text-left font-semibold text-foreground">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.label} className={cn(i % 2 === 1 && "bg-muted/20", "border-t border-border")}>
              <td className="px-4 py-3 font-medium text-foreground">{row.label}</td>
              {row.values.map((v, j) => (
                <td key={j} className="px-4 py-3 text-muted-foreground">
                  {v === true ? (
                    <Check className="h-4 w-4 text-success" />
                  ) : v === false ? (
                    <X className="h-4 w-4 text-danger" />
                  ) : v === "partial" ? (
                    <Minus className="h-4 w-4 text-warning" />
                  ) : (
                    v
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
