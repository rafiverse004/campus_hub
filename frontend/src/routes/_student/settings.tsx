import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Camera } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { FieldError } from "@/components/campus/AuthShell";
import { ConfirmDialog } from "@/components/campus/ConfirmDialog";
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
import { pageHead } from "@/lib/seo";
import { isValidEmail, isValidStudentId } from "@/lib/validation";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/_student/settings")({
  head: () => pageHead("Profile Settings", "Edit your CampusHub profile, availability and password."),
  component: SettingsPage,
});

function SettingsPage() {
  const { me, updateMe } = useAppStore();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(me);
  const [errors, setErrors] = useState<Partial<Record<"name" | "studentId" | "email" | "github", string>>>({});
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [passwordError, setPasswordError] = useState("");

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (form.name.trim().length < 2) next.name = "Enter your full name.";
    if (!isValidStudentId(form.studentId)) next.studentId = "Student ID must be exactly 9 digits.";
    if (!isValidEmail(form.email)) next.email = "Enter a valid email address.";
    if (form.github && !/^https:\/\/github\.com\/[\w-]+\/?$/.test(form.github))
      next.github = "Use a link like https://github.com/username.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    updateMe({ ...form, name: form.name.trim() });
    toast.success("Profile updated", { description: "Changes last for this demo session only." });
  }

  function handlePassword(event: FormEvent) {
    event.preventDefault();
    if (!passwords.current) return setPasswordError("Enter your current password.");
    if (passwords.next.length < 8) return setPasswordError("New password must be at least 8 characters.");
    if (passwords.next !== passwords.confirm) return setPasswordError("The new passwords do not match.");
    setPasswordError("");
    setPasswords({ current: "", next: "", confirm: "" });
    // Backend hand-off: PUT /api/profile/password.
    toast.success("Password changed", { description: "Demo only: no password was stored." });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Profile Settings" description="Your student ID and email are never shown on your public profile." />

      <form onSubmit={handleSave} noValidate>
        <Panel title="Profile">
          <div className="flex items-center gap-4">
            <StudentAvatar src={form.avatar} name={form.name} size="lg" />
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label="Profile picture"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) set("avatar", URL.createObjectURL(file));
                }}
              />
              <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                <Camera /> Change picture
              </Button>
              <p className="mt-1.5 text-xs text-muted-foreground">JPG or PNG. Shown as a preview only.</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} className="mt-1.5" />
              <FieldError message={errors.name} />
            </div>
            <div>
              <Label htmlFor="studentId">Student ID</Label>
              <Input
                id="studentId"
                inputMode="numeric"
                maxLength={9}
                value={form.studentId}
                onChange={(e) => set("studentId", e.target.value.replace(/\D/g, "").slice(0, 9))}
                className="mt-1.5"
              />
              <FieldError message={errors.studentId} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className="mt-1.5" />
              <FieldError message={errors.email} />
            </div>
            <div className="min-w-0">
              <Label htmlFor="department">Department</Label>
              <Select value={form.department} onValueChange={(v) => set("department", v)}>
                <SelectTrigger id="department" className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="semester">Current Semester</Label>
              <Select value={String(form.semester)} onValueChange={(v) => set("semester", Number(v))}>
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
              <Textarea id="bio" rows={4} maxLength={300} value={form.bio} onChange={(e) => set("bio", e.target.value)} className="mt-1.5" />
              <p className="mt-1 text-right text-xs text-muted-foreground">{form.bio.length}/300</p>
            </div>
            <div>
              <Label htmlFor="github">GitHub Link</Label>
              <Input id="github" placeholder="https://github.com/username" value={form.github} onChange={(e) => set("github", e.target.value.trim())} className="mt-1.5" />
              <FieldError message={errors.github} />
            </div>
            <div>
              <Label htmlFor="availability">Availability</Label>
              <Select value={form.availability} onValueChange={(v) => set("availability", v as Availability)}>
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
            <Button type="button" variant="outline" onClick={() => { setForm(me); setErrors({}); }}>
              Reset
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </Panel>
      </form>

      <form onSubmit={handlePassword} noValidate>
        <Panel title="Password">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="current">Current Password</Label>
              <Input id="current" type="password" autoComplete="current-password" value={passwords.current} onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="next">New Password</Label>
              <Input id="next" type="password" autoComplete="new-password" value={passwords.next} onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="confirm">Confirm New Password</Label>
              <Input id="confirm" type="password" autoComplete="new-password" value={passwords.confirm} onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))} className="mt-1.5" />
            </div>
          </div>
          <FieldError message={passwordError} />
          <div className="mt-5 flex justify-end">
            <Button type="submit" variant="outline">Update Password</Button>
          </div>
        </Panel>
      </form>

      <section className="rounded-xl border border-destructive/30 bg-card p-5">
        <h2 className="text-base font-semibold text-destructive">Deactivate Account</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Your profile will be hidden from other students and you will be signed out. Your connections and messages are kept in case you return.
        </p>
        <ConfirmDialog
          trigger={<Button variant="destructive" className="mt-4">Deactivate Account</Button>}
          title="Deactivate your account?"
          description="Other students will no longer be able to find or message you. In this demo nothing is actually changed."
          confirmLabel="Deactivate"
          destructive
          onConfirm={() => {
            // Backend hand-off: POST /api/profile/deactivate.
            toast("Account deactivated (demo)", { description: "You have been signed out." });
            void navigate({ to: "/" });
          }}
        />
      </section>
    </div>
  );
}
