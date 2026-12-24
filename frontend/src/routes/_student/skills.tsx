import { createFileRoute } from "@tanstack/react-router";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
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
import { LEVELS, SKILLS } from "@/data/constants";
import type { Level, SkillSection } from "@/data/types";
import { pageHead } from "@/lib/seo";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/_student/skills")({
  head: () => pageHead("My Skills", "Manage the skills you can teach and the skills you want to learn on CampusHub."),
  component: SkillsPage,
});

const SECTIONS: { key: SkillSection; title: string; hint: string; levelLabel: string }[] = [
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

function AddSkillDialog({ section, title }: { section: SkillSection; title: string }) {
  const { mySkills, addSkill } = useAppStore();
  const [open, setOpen] = useState(false);
  const [skill, setSkill] = useState("");
  const [level, setLevel] = useState<Level>("Beginner");
  const taken = new Set(mySkills[section].map((s) => s.skill));
  const available = SKILLS.filter((s) => !taken.has(s));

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
          <DialogDescription>Choose a skill and your proficiency level.</DialogDescription>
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
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor={`${section}-level`}>Proficiency</Label>
            <Select value={level} onValueChange={(v) => setLevel(v as Level)}>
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
            disabled={!skill}
            onClick={() => {
              addSkill(section, { skill, level });
              toast.success(`${skill} added`);
              setOpen(false);
            }}
          >
            Add Skill
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SkillsPage() {
  const { mySkills, removeSkill, setSkillLevel } = useAppStore();

  return (
    <div>
      <PageHeader
        title="My Skills"
        description="You can list the same skill in both sections. Changes last for this demo session only."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        {SECTIONS.map((section) => {
          const skills = mySkills[section.key];
          return (
            <Panel
              key={section.key}
              title={section.title}
              action={<AddSkillDialog section={section.key} title={section.title} />}
            >
              <p className="-mt-2 mb-4 text-sm text-muted-foreground">{section.hint}</p>
              {skills.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="No skills added"
                  description="Use Add Skill to choose from the predefined skills."
                />
              ) : (
                <ul className="space-y-3" data-testid={`${section.key}-list`}>
                  {skills.map((s) => (
                    <li
                      key={s.skill}
                      className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 sm:flex-row sm:items-center"
                    >
                      <p className="min-w-0 flex-1 text-sm font-medium">{s.skill}</p>
                      <div className="flex items-center gap-2">
                        <Select
                          value={s.level}
                          onValueChange={(v) => setSkillLevel(section.key, s.skill, v as Level)}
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
                          onConfirm={() => {
                            removeSkill(section.key, s.skill);
                            toast(`${s.skill} removed`);
                          }}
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
