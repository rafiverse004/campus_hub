import { createFileRoute } from "@tanstack/react-router";
import { Search, SearchX } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import { EmptyState } from "@/components/campus/EmptyState";
import { PageHeader } from "@/components/campus/PageHeader";
import { StudentCard } from "@/components/campus/StudentCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEPARTMENTS, SEMESTERS } from "@/data/constants";
import type { Student, Level } from "@/data/types";
import { apiRequest } from "@/lib/api";
import { pageHead } from "@/lib/seo";
import { toast } from "sonner";

const searchSchema = z.object({
  q: z.string().optional(),
  skill: z.string().optional(),
  dept: z.string().optional(),
  sem: z.string().optional(),
});

export const Route = createFileRoute("/_student/discover")({
  validateSearch: searchSchema,
  head: () =>
    pageHead(
      "Discover Students",
      "Search Eastern University students by name, skill, department and semester.",
    ),
  component: DiscoverPage,
});

const ALL = "all";

type AvailableSkill = {
  skill_id: number;
  skill_name: string;
};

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

type SkillsResponse = {
  success: boolean;
  available_skills: AvailableSkill[];
};

function DiscoverPage() {
  const { q = "", skill, dept, sem } = Route.useSearch();
  const navigate = Route.useNavigate();

  const [students, setStudents] = useState<Student[]>([]);
  const [availableSkills, setAvailableSkills] = useState<AvailableSkill[]>([]);
  const [loading, setLoading] = useState(true);

  function setFilter(
    key: "q" | "skill" | "dept" | "sem",
    value: string,
  ) {
    void navigate({
      to: ".",
      search: (prev) => ({
        ...prev,
        [key]: value && value !== ALL ? value : undefined,
      }),
      replace: true,
    });
  }

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      try {
        const skillsData = await apiRequest<SkillsResponse>(
          "skills/index.php",
        );

        setAvailableSkills(skillsData.available_skills);

        const params = new URLSearchParams();

        if (q.trim()) params.set("search", q.trim());

        if (dept) {
          const department = DEPARTMENTS.find(
            (d) => d.name === dept,
          );

          if (department) {
            params.set("department_id", String(department.id));
          }
        }

        if (sem) params.set("semester", sem);

        if (skill) {
          const selectedSkill = skillsData.available_skills.find(
            (s) => s.skill_name === skill,
          );

          if (selectedSkill) {
            params.set("skill_id", String(selectedSkill.skill_id));
          }
        }

        const queryString = params.toString();

        const data = await apiRequest<DiscoverResponse>(
          `students/discover.php${queryString ? `?${queryString}` : ""}`,
        );

        setStudents(
          data.students.map((s) => ({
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
          })),
        );
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load students",
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [q, skill, dept, sem]);

  const hasFilters = Boolean(q.trim() || skill || dept || sem);

  return (
    <div>
      <PageHeader
        title="Discover Students"
        description="Find students by the skills they can teach."
      />

      <div className="grid gap-3 rounded-xl border border-border bg-card p-4 shadow-(--shadow-card) sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,0.9fr)]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={q}
            onChange={(e) => setFilter("q", e.target.value)}
            placeholder="Search by student name"
            aria-label="Search by student name"
            className="pl-9"
          />
        </div>

        <Select
          value={skill ?? ALL}
          onValueChange={(v) => setFilter("skill", v)}
        >
          <SelectTrigger aria-label="Filter by skill">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value={ALL}>All skills</SelectItem>

            {availableSkills.map((s) => (
              <SelectItem key={s.skill_id} value={s.skill_name}>
                {s.skill_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={dept ?? ALL}
          onValueChange={(v) => setFilter("dept", v)}
        >
          <SelectTrigger aria-label="Filter by department">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value={ALL}>All departments</SelectItem>

            {DEPARTMENTS.map((d) => (
              <SelectItem key={d.id} value={d.name}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={sem ?? ALL}
          onValueChange={(v) => setFilter("sem", v)}
        >
          <SelectTrigger aria-label="Filter by semester">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value={ALL}>All semesters</SelectItem>

            {SEMESTERS.map((s) => (
              <SelectItem key={s} value={String(s)}>
                Semester {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-5 mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" data-testid="result-count">
          {loading
            ? "Loading students..."
            : `${students.length} ${students.length === 1 ? "student" : "students"} found`}
        </p>

        {hasFilters ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              void navigate({ to: ".", search: {}, replace: true })
            }
          >
            Clear filters
          </Button>
        ) : null}
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Loading students...
        </p>
      ) : students.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No students match your search"
          description="Try a different name or remove some filters."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {students.map((s) => (
            <StudentCard key={s.id} student={s} />
          ))}
        </div>
      )}
    </div>
  );
}