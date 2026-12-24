import type { Availability } from "@/data/types";
import { cn } from "@/lib/utils";

const DOT: Record<Availability, string> = {
  Available: "bg-success",
  Busy: "bg-warning",
  Unavailable: "bg-muted-foreground/50",
};

const PILL: Record<Availability, string> = {
  Available: "bg-success/10 text-success border-success/20",
  Busy: "bg-warning/15 text-foreground border-warning/40",
  Unavailable: "bg-muted text-muted-foreground border-border",
};

export function StatusDot({ status, className }: { status: Availability; className?: string }) {
  return <span className={cn("inline-block size-2.5 rounded-full", DOT[status], className)} />;
}

/** Availability pill used everywhere a student's status is shown. */
export function StatusBadge({ status, className }: { status: Availability; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        PILL[status],
        className,
      )}
    >
      <StatusDot status={status} className="size-1.5" />
      {status}
    </span>
  );
}
