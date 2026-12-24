import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Github, UserX } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/campus/ConfirmDialog";
import { ConnectButton } from "@/components/campus/ConnectButton";
import { EmptyState } from "@/components/campus/EmptyState";
import { Panel } from "@/components/campus/PageHeader";
import { SkillChip } from "@/components/campus/SkillChip";
import { StatusBadge } from "@/components/campus/StatusBadge";
import { StudentAvatar } from "@/components/campus/StudentAvatar";
import { Button } from "@/components/ui/button";
import type { SkillEntry } from "@/data/types";
import { pageHead } from "@/lib/seo";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/_student/students/$id")({
  head: () => pageHead("Student Profile", "View a student's skills, availability and bio on CampusHub."),
  component: StudentProfilePage,
});

function SkillList({ skills, empty }: { skills: SkillEntry[]; empty: string }) {
  if (skills.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="flex flex-wrap gap-2">
      {skills.map((s) => (
        <li key={s.skill} className="max-w-full">
          <SkillChip skill={s.skill} level={s.level} className="px-3 py-1.5 text-sm" />
        </li>
      ))}
    </ul>
  );
}

function StudentProfilePage() {
  const { id } = Route.useParams();
  const { getStudent, relations, cancelRequest } = useAppStore();
  const student = getStudent(id);

  if (!student) {
    return (
      <EmptyState
        icon={UserX}
        title="Student not found"
        description="This profile does not exist or is no longer available."
        action={
          <Button asChild size="sm">
            <Link to="/discover">Back to Discover</Link>
          </Button>
        }
      />
    );
  }

  const relation = relations[student.id];
  const firstName = student.name.split(" ")[0] ?? student.name;

  return (
    <div className="space-y-6">
      <Link to="/discover" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
        <ArrowLeft className="size-4" /> Back to Discover
      </Link>

      <Panel>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <StudentAvatar src={student.avatar} name={student.name} size="xl" />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold">{student.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {student.department} · Semester {student.semester}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <StatusBadge status={student.availability} />
              {relation === "connected" ? (
                <span className="text-xs font-medium text-success">Connected</span>
              ) : null}
              {student.github ? (
                <a
                  href={student.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  <Github className="size-4" /> GitHub profile
                </a>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:flex-col sm:items-stretch">
            <ConnectButton student={student} size="default" />
            {relation === "outgoing" ? (
              <ConfirmDialog
                trigger={<Button variant="ghost">Cancel request</Button>}
                title="Cancel connection request?"
                description={`Your request to ${student.name} will be withdrawn.`}
                confirmLabel="Cancel request"
                destructive
                onConfirm={() => {
                  cancelRequest(student.id);
                  toast(`Request to ${firstName} cancelled`);
                }}
              />
            ) : null}
          </div>
        </div>
      </Panel>

      <Panel title="About">
        <p className="text-sm leading-relaxed text-muted-foreground">{student.bio}</p>
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Skills I Can Teach">
          <SkillList skills={student.teach} empty={`${firstName} has not listed any skills to teach yet.`} />
        </Panel>
        <Panel title="Skills I Want to Learn">
          <SkillList skills={student.learn} empty={`${firstName} has not listed any skills to learn yet.`} />
        </Panel>
      </div>
    </div>
  );
}
