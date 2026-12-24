import { createFileRoute } from "@tanstack/react-router";
import { Search, SearchX } from "lucide-react";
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
import { DEPARTMENTS, SEMESTERS, SKILLS } from "@/data/constants";
import { pageHead } from "@/lib/seo";
import { useAppStore } from "@/store/app-store";

const searchSchema = z.object({
  q: z.string().optional(),
  skill: z.string().optional(),
  dept: z.string().optional(),
  sem: z.string().optional(),
});

export const Route = createFileRoute("/_student/discover")({
  validateSearch: searchSchema,
  head: () => pageHead("Discover Students", "Search Eastern University students by name, skill, department and semester."),
  component: DiscoverPage,
});

const ALL = "all";

function DiscoverPage() {
  const { students } = useAppStore();
  const { q = "", skill, dept, sem } = Route.useSearch();
  const navigate = Route.useNavigate();

  function setFilter(key: "q" | "skill" | "dept" | "sem", value: string) {
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, [key]: value && value !== ALL ? value : undefined }),
      replace: true,
    });
  }

  const query = q.trim().toLowerCase();
  const results = students.filter(
    (s) =>
      (!query || s.name.toLowerCase().includes(query)) &&
      (!skill || s.teach.some((t) => t.skill === skill)) &&
      (!dept || s.department === dept) &&
      (!sem || String(s.semester) === sem),
  );
  const hasFilters = Boolean(query || skill || dept || sem);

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
        <Select value={skill ?? ALL} onValueChange={(v) => setFilter("skill", v)}>
          <SelectTrigger aria-label="Filter by skill">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All skills</SelectItem>
            {SKILLS.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={dept ?? ALL} onValueChange={(v) => setFilter("dept", v)}>
          <SelectTrigger aria-label="Filter by department">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All departments</SelectItem>
            {DEPARTMENTS.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sem ?? ALL} onValueChange={(v) => setFilter("sem", v)}>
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
          {results.length} {results.length === 1 ? "student" : "students"} found
        </p>
        {hasFilters ? (
          <Button variant="ghost" size="sm" onClick={() => void navigate({ to: ".", search: {}, replace: true })}>
            Clear filters
          </Button>
        ) : null}
      </div>

      {results.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No students match your search"
          description="Try a different name or remove some filters."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((s) => (
            <StudentCard key={s.id} student={s} />
          ))}
        </div>
      )}
    </div>
  );
}
