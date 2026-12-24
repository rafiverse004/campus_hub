import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Student } from "@/data/types";
import { ConnectButton } from "./ConnectButton";
import { SkillChip } from "./SkillChip";
import { StatusBadge } from "./StatusBadge";
import { StudentAvatar } from "./StudentAvatar";

/**
 * Student card for the directory, recommendations and connections.
 * `actions` replaces the default View Profile + Connect buttons.
 */
export function StudentCard({ student, actions }: { student: Student; actions?: ReactNode }) {
  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-(--shadow-card) transition-shadow hover:shadow-(--shadow-lift)">
      <div className="flex items-start gap-3">
        <StudentAvatar src={student.avatar} name={student.name} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold">
            <Link
              to="/students/$id"
              params={{ id: student.id }}
              className="hover:text-primary"
            >
              {student.name}
            </Link>
          </h3>
          <p className="truncate text-sm text-muted-foreground">{student.department}</p>
          <p className="text-sm text-muted-foreground">Semester {student.semester}</p>
        </div>
      </div>

      <div className="mt-3">
        <StatusBadge status={student.availability} />
      </div>

      <div className="mt-4 flex-1">
        <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Can teach
        </p>
        <div className="flex flex-wrap gap-1.5">
          {student.teach.slice(0, 3).map((s) => (
            <SkillChip key={s.skill} skill={s.skill} />
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {actions ?? (
          <>
            <Button asChild size="sm" variant="outline" className="flex-1">
              <Link to="/students/$id" params={{ id: student.id }}>
                View Profile
              </Link>
            </Button>
            <ConnectButton student={student} className="flex-1" />
          </>
        )}
      </div>
    </article>
  );
}
