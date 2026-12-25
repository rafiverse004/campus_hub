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
import { apiRequest } from "@/lib/api";
import { pageHead } from "@/lib/seo";
import { isValidEmail, isValidStudentId } from "@/lib/validation";

export const Route = createFileRoute("/register")({
  head: () =>
    pageHead("Join CampusHub", "Create your CampusHub profile with your Eastern University student ID and start sharing skills."),
  component: RegisterPage,
});

type Errors = Partial<
  Record<"name" | "studentId" | "email" | "password" | "department" | "semester", string>
>;

interface RegisterResponse {
  success: boolean;
  message: string;
}

function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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

    setIsSubmitting(true);

    try {
      const response = await apiRequest<RegisterResponse>("auth/register.php", {
        method: "POST",
        body: JSON.stringify({
          full_name: name.trim(),
          student_id: studentId,
          email: email.trim(),
          password,
          department_id: Number(department),
          semester: Number(semester),
        }),
      });

      if (!response.success) {
        throw new Error(response.message || "Registration failed.");
      }

      toast.success("Welcome to CampusHub!", {
        description: "Your account has been created. Please sign in.",
      });

      void navigate({ to: "/login" });

    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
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
          <Input
            id="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
            placeholder="9 digits"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value.replace(/\D/g, "").slice(0, 9))}
            className="mt-1.5"
          />
          <FieldError message={errors.studentId} />
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5"
          />
          <FieldError message={errors.email} />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5"
          />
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
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name}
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

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating account..." : "Create Account"}
        </Button>
      </form>
    </AuthShell>
  );
}