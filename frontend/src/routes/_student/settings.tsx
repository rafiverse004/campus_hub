import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { FieldError } from "@/components/campus/AuthShell";
import { PageHeader, Panel } from "@/components/campus/PageHeader";
import { StatusDot } from "@/components/campus/StatusBadge";
import { StudentAvatar } from "@/components/campus/StudentAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AVAILABILITY, DEPARTMENTS, SEMESTERS } from "@/data/constants";
import type { Availability } from "@/data/types";
import { apiRequest } from "@/lib/api";
import { pageHead } from "@/lib/seo";
import { isValidEmail, isValidStudentId } from "@/lib/validation";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/_student/settings")({
  head: () => pageHead("Profile Settings", "Edit your CampusHub profile, and availability."),
  component: SettingsPage,
});

interface ProfileResponse {
  success: boolean;
  profile: {
    user_id: number;
    student_id: string;
    full_name: string;
    email: string;
    profile_picture: string | null;
    department_id: number;
    department_name: string;
    semester: number;
    bio: string | null;
    github_link: string | null;
    availability: Availability;
  };
}

interface UpdateResponse {
  success: boolean;
  message: string;
}

function SettingsPage() {
  const { me, updateMe } = useAppStore();

  const [form, setForm] = useState(me);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [errors, setErrors] = useState<
    Partial<Record<"name" | "studentId" | "email" | "github", string>>
  >({});

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await apiRequest<ProfileResponse>("students/profile.php");

        const profile = response.profile;

        const updatedProfile = {
          name: profile.full_name,
          studentId: profile.student_id,
          email: profile.email,
          department: profile.department_name,
          semester: Number(profile.semester),
          availability: profile.availability,
          bio: profile.bio ?? "",
          github: profile.github_link ?? "",
          avatar: profile.profile_picture || me.avatar,
        };

        setForm(updatedProfile);
        updateMe(updatedProfile);

      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not load your profile."
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadProfile();
  }, []);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const next: typeof errors = {};

    if (form.name.trim().length < 2) {
      next.name = "Enter your full name.";
    }

    if (!isValidStudentId(form.studentId)) {
      next.studentId = "Student ID must be exactly 9 digits.";
    }

    if (!isValidEmail(form.email)) {
      next.email = "Enter a valid email address.";
    }

    if (
      form.github &&
      !/^https:\/\/github\.com\/[\w-]+\/?$/.test(form.github)
    ) {
      next.github = "Use a link like https://github.com/username.";
    }

    setErrors(next);

    if (Object.keys(next).length > 0) return;

    const department = DEPARTMENTS.find(
      (d) => d.name === form.department
    );

    if (!department) {
      toast.error("Please select a valid department.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await apiRequest<UpdateResponse>("students/profile.php", {
        method: "PUT",
        body: JSON.stringify({
          full_name: form.name.trim(),
          student_id: form.studentId,
          department_id: department.id,
          semester: form.semester,
          bio: form.bio,
          github_link: form.github || "",
          availability: form.availability,
        }),
      });

      if (!response.success) {
        throw new Error(response.message || "Profile update failed.");
      }

      const updatedProfile = {
        ...form,
        name: form.name.trim(),
      };

      setForm(updatedProfile);
      updateMe(updatedProfile);

      toast.success("Profile updated successfully.");

    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update your profile."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Profile Settings"
        description="Your student ID and email are never shown on your public profile."
      />

      <form onSubmit={handleSave} noValidate>
        <Panel title="Profile">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading your profile...</p>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <StudentAvatar src={form.avatar} name={form.name} size="lg" />
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    className="mt-1.5"
                  />
                  <FieldError message={errors.name} />
                </div>

                <div>
                  <Label htmlFor="studentId">Student ID</Label>
                  <Input
                    id="studentId"
                    inputMode="numeric"
                    maxLength={9}
                    value={form.studentId}
                    onChange={(e) =>
                      set("studentId", e.target.value.replace(/\D/g, "").slice(0, 9))
                    }
                    className="mt-1.5"
                  />
                  <FieldError message={errors.studentId} />
                </div>

                <div className="sm:col-span-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    disabled
                    className="mt-1.5"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Your email cannot be changed.
                  </p>
                </div>

                <div className="min-w-0">
                  <Label htmlFor="department">Department</Label>
                  <Select
                    value={String(
                      DEPARTMENTS.find((d) => d.name === form.department)?.id ?? ""
                    )}
                    onValueChange={(v) => {
                      const selected = DEPARTMENTS.find(
                        (d) => d.id === Number(v)
                      );
                      if (selected) set("department", selected.name);
                    }}
                  >
                    <SelectTrigger id="department" className="mt-1.5">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>

                    <SelectContent>
                      {DEPARTMENTS.map((d) => (
                        <SelectItem key={d.id} value={String(d.id)}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="semester">Current Semester</Label>
                  <Select
                    value={String(form.semester)}
                    onValueChange={(v) => set("semester", Number(v))}
                  >
                    <SelectTrigger id="semester" className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      {SEMESTERS.map((s) => (
                        <SelectItem key={s} value={String(s)}>
                          Semester {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="sm:col-span-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    rows={4}
                    maxLength={300}
                    value={form.bio}
                    onChange={(e) => set("bio", e.target.value)}
                    className="mt-1.5"
                  />
                  <p className="mt-1 text-right text-xs text-muted-foreground">
                    {form.bio.length}/300
                  </p>
                </div>

                <div>
                  <Label htmlFor="github">GitHub Link</Label>
                  <Input
                    id="github"
                    placeholder="https://github.com/username"
                    value={form.github}
                    onChange={(e) => set("github", e.target.value)}
                    className="mt-1.5"
                  />
                  <FieldError message={errors.github} />
                </div>

                <div>
                  <Label htmlFor="availability">Availability</Label>
                  <Select
                    value={form.availability}
                    onValueChange={(v) => set("availability", v as Availability)}
                  >
                    <SelectTrigger id="availability" className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      {AVAILABILITY.map((a) => (
                        <SelectItem key={a} value={a}>
                          <span className="flex items-center gap-2">
                            <StatusDot status={a} className="size-2" /> {a}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setForm(me);
                    setErrors({});
                  }}
                >
                  Reset
                </Button>

                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </>
          )}
        </Panel>
      </form>
    </div>
  );
}