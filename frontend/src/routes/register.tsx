import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AuthShell, FieldError } from "@/components/campus/AuthShell";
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
import { DEPARTMENTS, SEMESTERS } from "@/data/constants";
import { pageHead } from "@/lib/seo";
import { isValidEmail, isValidStudentId } from "@/lib/validation";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/register")({
  head: () =>
    pageHead("Join CampusHub", "Create your CampusHub profile with your Eastern University student ID and start sharing skills."),
  component: RegisterPage,
});

type Errors = Partial<
  Record<"name" | "studentId" | "email" | "password" | "department" | "semester", string>
>;

function RegisterPage() {
  const navigate = useNavigate();
  const { updateMe } = useAppStore();
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Enter your full name.";
    if (!isValidStudentId(studentId)) next.studentId = "Student ID must be exactly 9 digits.";
    if (!isValidEmail(email)) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (!department) next.department = "Choose your department.";
    if (!semester) next.semester = "Choose your current semester.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    // Backend hand-off: POST /api/register with the fields above.
    updateMe({ name: name.trim(), studentId, email, department, semester: Number(semester) });
    toast.success("Welcome to CampusHub", {
      description: "This is a demo, so your account is not saved.",
    });
    void navigate({ to: "/dashboard" });
  }

  return (
    <AuthShell
      title="Join CampusHub"
      subtitle="Create your student profile in a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" />
          <FieldError message={errors.name} />
        </div>
        <div>
          <Label htmlFor="studentId">Student ID</Label>
          <Input
            id="studentId"
            inputMode="numeric"
            maxLength={9}
            placeholder="9 digits"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value.replace(/\D/g, "").slice(0, 9))}
            className="mt-1.5"
          />
          <FieldError message={errors.studentId} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5" />
          <FieldError message={errors.email} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5" />
          <FieldError message={errors.password} />
        </div>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_9rem]">
          <div className="min-w-0">
            <Label htmlFor="department">Department</Label>
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger id="department" className="mt-1.5">
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {DEPARTMENTS.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={errors.department} />
          </div>
          <div>
            <Label htmlFor="semester">Current Semester</Label>
            <Select value={semester} onValueChange={setSemester}>
              <SelectTrigger id="semester" className="mt-1.5">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                {SEMESTERS.map((s) => (
                  <SelectItem key={s} value={String(s)}>
                    Semester {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={errors.semester} />
          </div>
        </div>
        <Button type="submit" className="w-full" size="lg">
          Create Account
        </Button>
      </form>
    </AuthShell>
  );
}
