import { createFileRoute } from "@tanstack/react-router";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/campus/ConfirmDialog";
import { EmptyState } from "@/components/campus/EmptyState";
import { PageHeader, Panel } from "@/components/campus/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LEVELS } from "@/data/constants";
import type { Level, SkillSection } from "@/data/types";
import { apiRequest } from "@/lib/api";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_student/skills")({
  head: () =>
    pageHead(
      "My Skills",
      "Manage the skills you can teach and the skills you want to learn on CampusHub.",
    ),
  component: SkillsPage,
});

type AvailableSkill = {
  skill_id: number;
  skill_name: string;
};

type MySkill = {
  student_skill_id: number;
  skill_id: number;
  skill: string;
  level: Level;
};

type SkillsResponse = {
  success: boolean;
  available_skills: AvailableSkill[];
  my_skills: {
    student_skill_id: number;
    skill_id: number;
    skill_name: string;
    skill_type: "Can Teach" | "Want to Learn";
    proficiency: Level;
  }[];
};

const SECTIONS: {
  key: SkillSection;
  title: string;
  hint: string;
  levelLabel: string;
}[] = [
  {
    key: "teach",
    title: "Skills I Can Teach",
    hint: "Other students find you through these.",
    levelLabel: "Your proficiency",
  },
  {
    key: "learn",
    title: "Skills I Want to Learn",
    hint: "We recommend students who can teach these.",
    levelLabel: "Your current level",
  },
];

function AddSkillDialog({
  section,
  title,
  availableSkills,
  existingSkills,
  onAdd,
}: {
  section: SkillSection;
  title: string;
  availableSkills: AvailableSkill[];
  existingSkills: MySkill[];
  onAdd: (skillId: number, section: SkillSection, level: Level) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [skill, setSkill] = useState("");
  const [level, setLevel] = useState<Level>("Beginner");
  const [saving, setSaving] = useState(false);

  const taken = new Set(existingSkills.map((s) => s.skill_id));
  const available = availableSkills.filter((s) => !taken.has(s.skill_id));

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setSkill("");
          setLevel("Beginner");
        }
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" disabled={available.length === 0}>
          <Plus /> Add Skill
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add to {title}</DialogTitle>
          <DialogDescription>
            Choose a skill and your proficiency level.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor={`${section}-skill`}>Skill</Label>
            <Select value={skill} onValueChange={setSkill}>
              <SelectTrigger id={`${section}-skill`} className="mt-1.5">
                <SelectValue placeholder="Select a skill" />
              </SelectTrigger>
              <SelectContent>
                {available.map((s) => (
                  <SelectItem key={s.skill_id} value={String(s.skill_id)}>
                    {s.skill_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor={`${section}-level`}>Proficiency</Label>
            <Select
              value={level}
              onValueChange={(v) => setLevel(v as Level)}
            >
              <SelectTrigger id={`${section}-level`} className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEVELS.map((l) => (
                  <SelectItem key={l} value={l}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>

          <Button
            disabled={!skill || saving}
            onClick={async () => {
              setSaving(true);
              try {
                await onAdd(Number(skill), section, level);
                setOpen(false);
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? "Adding..." : "Add Skill"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SkillsPage() {
  const [availableSkills, setAvailableSkills] = useState<AvailableSkill[]>([]);
  const [mySkills, setMySkills] = useState<
    Record<SkillSection, MySkill[]>
  >({
    teach: [],
    learn: [],
  });
  const [loading, setLoading] = useState(true);

  async function loadSkills() {
    try {
      const data = await apiRequest<SkillsResponse>("skills/index.php");

      setAvailableSkills(data.available_skills);

      setMySkills({
        teach: data.my_skills
          .filter((s) => s.skill_type === "Can Teach")
          .map((s) => ({
            student_skill_id: s.student_skill_id,
            skill_id: s.skill_id,
            skill: s.skill_name,
            level: s.proficiency,
          })),

        learn: data.my_skills
          .filter((s) => s.skill_type === "Want to Learn")
          .map((s) => ({
            student_skill_id: s.student_skill_id,
            skill_id: s.skill_id,
            skill: s.skill_name,
            level: s.proficiency,
          })),
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load skills",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSkills();
  }, []);

  async function addSkill(
    skillId: number,
    section: SkillSection,
    level: Level,
  ) {
    try {
      await apiRequest("skills/index.php", {
        method: "POST",
        body: JSON.stringify({
          skill_id: skillId,
          skill_type: section === "teach" ? "Can Teach" : "Want to Learn",
          proficiency: level,
        }),
      });

      toast.success("Skill added");
      await loadSkills();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add skill",
      );
      throw error;
    }
  }

  async function updateLevel(
    studentSkillId: number,
    section: SkillSection,
    level: Level,
  ) {
    try {
      await apiRequest("skills/index.php", {
        method: "PUT",
        body: JSON.stringify({
          student_skill_id: studentSkillId,
          proficiency: level,
        }),
      });

      setMySkills((prev) => ({
        ...prev,
        [section]: prev[section].map((s) =>
          s.student_skill_id === studentSkillId
            ? { ...s, level }
            : s,
        ),
      }));

      toast.success("Proficiency updated");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update proficiency",
      );
      await loadSkills();
    }
  }

  async function removeSkill(
    studentSkillId: number,
    skillName: string,
  ) {
    try {
      await apiRequest("skills/index.php", {
        method: "DELETE",
        body: JSON.stringify({
          student_skill_id: studentSkillId,
        }),
      });

      toast.success(`${skillName} removed`);
      await loadSkills();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to remove skill",
      );
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading skills...</p>;
  }

  return (
    <div>
      <PageHeader
        title="My Skills"
        description="You can list the same skill in both sections."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {SECTIONS.map((section) => {
          const skills = mySkills[section.key];

          return (
            <Panel
              key={section.key}
              title={section.title}
              action={
                <AddSkillDialog
                  section={section.key}
                  title={section.title}
                  availableSkills={availableSkills}
                  existingSkills={skills}
                  onAdd={addSkill}
                />
              }
            >
              <p className="-mt-2 mb-4 text-sm text-muted-foreground">
                {section.hint}
              </p>

              {skills.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="No skills added"
                  description="Use Add Skill to choose from the predefined skills."
                />
              ) : (
                <ul
                  className="space-y-3"
                  data-testid={`${section.key}-list`}
                >
                  {skills.map((s) => (
                    <li
                      key={s.student_skill_id}
                      className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 sm:flex-row sm:items-center"
                    >
                      <p className="min-w-0 flex-1 text-sm font-medium">
                        {s.skill}
                      </p>

                      <div className="flex items-center gap-2">
                        <Select
                          value={s.level}
                          onValueChange={(v) =>
                            updateLevel(
                              s.student_skill_id,
                              section.key,
                              v as Level,
                            )
                          }
                        >
                          <SelectTrigger
                            className="h-8 w-36 bg-card text-xs"
                            aria-label={`${section.levelLabel} for ${s.skill}`}
                          >
                            <SelectValue />
                          </SelectTrigger>

                          <SelectContent>
                            {LEVELS.map((l) => (
                              <SelectItem key={l} value={l}>
                                {l}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <ConfirmDialog
                          trigger={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Remove ${s.skill}`}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 />
                            </Button>
                          }
                          title="Remove this skill?"
                          description={`"${s.skill}" will be removed from ${section.title}.`}
                          confirmLabel="Remove skill"
                          destructive
                          onConfirm={() =>
                            removeSkill(s.student_skill_id, s.skill)
                          }
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}