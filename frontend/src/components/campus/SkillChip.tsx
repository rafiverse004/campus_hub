import type { Level } from "@/data/types";
import { cn } from "@/lib/utils";

export function SkillChip({
  skill,
  level,
  className,
}: {
  skill: string;
  level?: Level;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground",
        className,
      )}
    >
      <span className="truncate">{skill}</span>
      {level ? <span className="shrink-0 font-normal opacity-70">· {level}</span> : null}
    </span>
  );
}
