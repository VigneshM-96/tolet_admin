import { cn } from "@/lib/utils";
import * as React from "react";
import { pickBarColor } from "./listing-format";

export type InfoRow = { label: string; value?: React.ReactNode };

export function Pill({
  children,
  tone = "default",
  index,
}: {
  children: React.ReactNode;
  tone?: "default" | "primary";
  index?: number;
}) {
  const accent = typeof index === "number" ? pickBarColor(index) : undefined;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-2.5 py-1 text-xs font-semibold",
        tone === "primary"
          ? "bg-primary/10 text-primary"
          : "bg-muted text-foreground/80",
      )}
      style={
        accent
          ? {
            borderLeft: `3px solid ${accent}`,
          }
          : undefined
      }
    >
      {children}
    </span>
  );
}

export const Section = ({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <section className={cn("border border-gray-100 rounded-lg bg-muted/30 p-3", className)} >
    <div className="mb-2" >
      <h3 className="text-sm font-semibold tracking-tight" > {title} </h3>
      {
        description ? (
          <p className="mt-0.5 text-xs text-muted-foreground" > {description} </p>
        ) : null
      }
    </div>
    {children}
  </section>
);

export const Rows = ({ rows }: { rows: InfoRow[] }) => (
  <div className="space-y-2" >
    {
      rows
        .filter((r) => r.value !== undefined)
        .map((r) => (
          <div key={r.label} className="grid grid-cols-12 gap-3" >
            <div className="col-span-12 sm:col-span-4 text-xs text-muted-foreground" >
              {r.label}
            </div>
            < div className="col-span-12 sm:col-span-8 text-sm font-medium break-words" >
              {r.value ?? "-"}
            </div>
          </div>
        ))
    }
  </div>
);

export const Stat = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="rounded-xl bg-background/70 p-3" >
    <div className="text-[11px] text-muted-foreground" > {label} </div>
    < div className="mt-1 text-lg font-semibold tracking-tight" > {value} </div>
  </div>
);

export function LatestEditBanner({
  title,
  pills,
  timestamp,
}: {
  title: string;
  pills: string[];
  timestamp: string;
}) {
  return (
    <div className="rounded-md border bg-muted/30 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold">{title}</div>

          {pills?.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {pills.map((p, i) => (
                <span
                  key={`${p}-${i}`}
                  className="inline-flex items-center rounded-sm bg-background px-2 py-1 text-xs font-medium border"
                  style={{ borderLeft: `3px solid ${pickBarColor(i)}` }}
                  title={p}
                >
                  {p}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="shrink-0 text-xs text-muted-foreground">{timestamp}</div>
      </div>
    </div>
  );
}


