import type { Availability } from "@/data/types";
import { cn } from "@/lib/utils";
import { StatusDot } from "./StatusBadge";

const SIZES = {
  sm: "size-9",
  md: "size-12",
  lg: "size-16",
  xl: "size-28",
} as const;

interface Props {
  src: string;
  name: string;
  size?: keyof typeof SIZES;
  status?: Availability;
  className?: string;
}

export function StudentAvatar({ src, name, size = "md", status, className }: Props) {
  return (
    <span className={cn("relative inline-block shrink-0", SIZES[size], className)}>
      {src ? (
        <img
          src={src}
          alt={`${name}'s profile picture`}
          className="size-full rounded-full border border-border bg-muted object-cover"
        />
      ) : (
        <span
          role="img"
          aria-label={`${name}'s profile picture`}
          className="flex size-full items-center justify-center rounded-full border border-border bg-muted text-sm font-semibold text-muted-foreground"
        >
          {name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join("")}
        </span>
      )}
      {status ? (
        <StatusDot
          status={status}
          className="absolute right-0 bottom-0 size-3 ring-2 ring-card"
        />
      ) : null}
    </span>
  );
}
