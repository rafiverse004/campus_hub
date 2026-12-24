import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path
        d="M16 9.5 9.5 21.5h13z"
        fill="none"
        strokeWidth="1.8"
        strokeLinejoin="round"
        className="stroke-primary-foreground"
      />
      <circle cx="16" cy="9.5" r="3" className="fill-primary-foreground" />
      <circle cx="9.5" cy="21.5" r="3" className="fill-primary-foreground" />
      <circle cx="22.5" cy="21.5" r="3" className="fill-primary-foreground" />
    </svg>
  );
}

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span
        className={cn(
          "font-display text-lg font-bold tracking-tight",
          inverted ? "text-navy-foreground" : "text-foreground",
        )}
      >
        Campus<span className={inverted ? "opacity-70" : "text-primary"}>Hub</span>
      </span>
    </span>
  );
}
