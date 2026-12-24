import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { UNIVERSITY } from "@/data/constants";
import { Logo } from "./Logo";

/** Centered card layout shared by the sign-in and registration pages. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link to="/" aria-label="CampusHub home">
          <Logo />
        </Link>
        <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-primary">
          Back to home
        </Link>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pt-4 pb-16 sm:items-center sm:pt-0">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-(--shadow-card) sm:p-8">
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
          <div className="mt-5 text-center text-sm text-muted-foreground">{footer}</div>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Demo only: no account is created and nothing is saved. For {UNIVERSITY} students.
          </p>
        </div>
      </main>
    </div>
  );
}

export function FieldError({ message }: { message?: string | undefined }) {
  return message ? <p className="mt-1 text-xs text-destructive">{message}</p> : null;
}
