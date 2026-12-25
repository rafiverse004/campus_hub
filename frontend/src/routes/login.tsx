import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AuthShell, FieldError } from "@/components/campus/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/lib/seo";
import { isValidEmail } from "@/lib/validation";
import { apiRequest } from "@/lib/api";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Sign In", "Sign in to CampusHub to find and connect with Eastern University students."),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { refreshSession } = useAppStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const next: { email?: string; password?: string } = {};

    if (!isValidEmail(email)) {
      next.email = "Enter a valid email address.";
    }

    if (!password) {
      next.password = "Enter your password.";
    }

    setErrors(next);

    if (Object.keys(next).length > 0) return;

    setIsSubmitting(true);

    try {
      await apiRequest("auth/login.php", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const role = await refreshSession();

      if (!role) {
        throw new Error("Signed in, but the session was not kept. Open the site at http://localhost:8080.");
      }

      toast.success("Welcome back!");

      void navigate({ to: role === "Admin" ? "/admin" : "/dashboard" });

    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Login failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Sign in to CampusHub"
      subtitle="Enter your details to continue to your dashboard."
      footer={
        <>
          New to CampusHub?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
          <span className="mx-2">·</span>
          <Link to="/admin" className="font-medium text-primary hover:underline">
            Admin sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@student.easternuni.example"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5"
          />
          <FieldError message={errors.email} />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative mt-1.5">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-10"
            />

            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          <FieldError message={errors.password} />
        </div>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>
      </form>
    </AuthShell>
  );
}