import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Github, UserX } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConnectButton } from "@/components/campus/ConnectButton";
import { EmptyState } from "@/components/campus/EmptyState";
import { Panel } from "@/components/campus/PageHeader";
import { SkillChip } from "@/components/campus/SkillChip";
import { StatusBadge } from "@/components/campus/StatusBadge";
import { StudentAvatar } from "@/components/campus/StudentAvatar";
import { Button } from "@/components/ui/button";
import type { Level, SkillEntry, Student } from "@/data/types";
import { apiRequest } from "@/lib/api";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_student/students/$id")({
  head: () =>
    pageHead(
      "Student Profile",
      "View a student's skills, availability and bio on CampusHub.",
    ),
  component: StudentProfilePage,
});

type DiscoverResponse = {
  success: boolean;
  students: {
    user_id: number;
    full_name: string;
    profile_picture: string | null;
    department_name: string;
    semester: number;
    bio: string | null;
    github_link: string | null;
    availability: Student["availability"];
    skills: {
      skill_id: number;
      skill_name: string;
      skill_type: "Can Teach" | "Want to Learn";
      proficiency: Level;
    }[];
  }[];
};

function SkillList({
  skills,
  empty,
}: {
  skills: SkillEntry[];
  empty: string;
}) {
  if (skills.length === 0) {
    return <p className="text-sm text-muted-foreground">{empty}</p>;
  }

  return (
    <ul className="flex flex-wrap gap-2">
      {skills.map((s) => (
        <li key={s.skill} className="max-w-full">
          <SkillChip
            skill={s.skill}
            level={s.level}
            className="px-3 py-1.5 text-sm"
          />
        </li>
      ))}
    </ul>
  );
}

function StudentProfilePage() {
  const { id } = Route.useParams();

  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);

      try {
        const data = await apiRequest<DiscoverResponse>(
          `students/discover.php?user_id=${encodeURIComponent(id)}`,
        );

        if (!data.students.length) {
          setStudent(null);
          return;
        }

        const s = data.students.find((student) => String(student.user_id) === id);

if (!s) {
  setStudent(null);
  return;
}

        setStudent({
          id: String(s.user_id),
          name: s.full_name,
          department: s.department_name,
          semester: Number(s.semester),
          availability: s.availability,
          bio: s.bio ?? "",
          ...(s.github_link ? { github: s.github_link } : {}),
          avatar: s.profile_picture ?? "",
          teach: s.skills
            .filter((item) => item.skill_type === "Can Teach")
            .map((item) => ({
              skill: item.skill_name,
              level: item.proficiency,
            })),
          learn: s.skills
            .filter((item) => item.skill_type === "Want to Learn")
            .map((item) => ({
              skill: item.skill_name,
              level: item.proficiency,
            })),
        });
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load student profile",
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [id]);

  if (loading) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Loading student profile...
      </p>
    );
  }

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

  const firstName = student.name.split(" ")[0] ?? student.name;

  return (
    <div className="space-y-6">
      <Link
        to="/discover"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" /> Back to Discover
      </Link>

      <Panel>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <StudentAvatar
            src={student.avatar}
            name={student.name}
            size="xl"
          />

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold">{student.name}</h1>

            <p className="mt-1 text-sm text-muted-foreground">
              {student.department} · Semester {student.semester}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <StatusBadge status={student.availability} />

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
          </div>
        </div>
      </Panel>

      <Panel title="About">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {student.bio || "No bio provided."}
        </p>
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Skills I Can Teach">
          <SkillList
            skills={student.teach}
            empty={`${firstName} has not listed any skills to teach yet.`}
          />
        </Panel>

        <Panel title="Skills I Want to Learn">
          <SkillList
            skills={student.learn}
            empty={`${firstName} has not listed any skills to learn yet.`}
          />
        </Panel>
      </div>
    </div>
  );
}