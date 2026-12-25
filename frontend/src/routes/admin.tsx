import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { BookOpen, GraduationCap, LogOut, Plus, Search, UserCheck, Users, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AuthShell } from "@/components/campus/AuthShell";
import { ConfirmDialog } from "@/components/campus/ConfirmDialog";
import { Logo } from "@/components/campus/Logo";
import { Panel } from "@/components/campus/PageHeader";
import { StudentAvatar } from "@/components/campus/StudentAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest } from "@/lib/api";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [...pageHead("Admin Dashboard", "CampusHub admin: student accounts and predefined skills.").meta, { name: "robots", content: "noindex" }],
  }),
  component: AdminRoute,
});

type AccountStatus = "Active" | "Inactive";

interface Account {
  user_id: number;
  student_id: string;
  full_name: string;
  email: string;
  department_name: string;
  semester: number;
  account_status: AccountStatus;
  created_at: string;
}

interface Skill {
  skill_id: number;
  skill_name: string;
  total_students: number;
}

function errorText(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

// "2026-12-25 05:47:42" -> "25 Dec 2026"
function joinedDate(value: string) {
  return new Date(value.replace(" ", "T")).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Only a signed-in admin sees the dashboard. The API checks the role again on every request.
function AdminRoute() {
  const { session, role, refreshSession } = useAppStore();
  const navigate = useNavigate();
  const isStudent = session === "authed" && role === "Student";

  useEffect(() => {
    if (isStudent) void navigate({ to: "/dashboard", replace: true });
  }, [isStudent, navigate]);

  if (session === "guest") return <AdminSignIn />;
  if (session === "authed" && role === "Admin") return <AdminPage />;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface px-4 text-center">
      <p className="text-sm text-muted-foreground">
        {session === "error" ? "Cannot reach the server. Check that Apache and MySQL are running." : "Loading..."}
      </p>
      {session === "error" ? (
        <Button size="sm" onClick={() => void refreshSession()}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

function AdminSignIn() {
  const { refreshSession, signOut } = useAppStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const login = await apiRequest<{ user: { role: "Student" | "Admin" } }>("auth/login.php", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (login.user.role !== "Admin") {
        await signOut();
        throw new Error("This account is not an admin. Use the student sign in.");
      }
      if (!(await refreshSession())) {
        throw new Error("Signed in, but the session was not kept. Open the site at http://localhost:8080.");
      }
    } catch (error) {
      toast.error(errorText(error, "Sign in failed."));
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Admin sign in"
      subtitle="Sign in with an administrator account."
      footer={
        <Link to="/login" className="font-medium text-primary hover:underline">
          Student sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="admin-email">Email</Label>
          <Input id="admin-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="admin-password">Password</Label>
          <Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5" />
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </AuthShell>
  );
}

function SearchBox({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} className="pl-9" />
    </div>
  );
}

function StatusPill({ status }: { status: AccountStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
        status === "Active" ? "border-success/20 bg-success/10 text-success" : "border-destructive/20 bg-destructive/10 text-destructive",
      )}
    >
      {status}
    </span>
  );
}

function NoRows({ colSpan, text }: { colSpan: number; text: string }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="py-10 text-center text-sm text-muted-foreground">
        {text}
      </TableCell>
    </TableRow>
  );
}

function AdminPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [accountQuery, setAccountQuery] = useState("");
  const [skillQuery, setSkillQuery] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const { signOut } = useAppStore();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    try {
      const [studentData, skillData] = await Promise.all([
        apiRequest<{ data: Account[] }>("admin/index.php?type=students"),
        apiRequest<{ data: Skill[] }>("admin/index.php?type=skills"),
      ]);
      setAccounts(studentData.data);
      setSkills(skillData.data);
      setLoading(false);
    } catch (error) {
      toast.error(errorText(error, "Could not load the admin data."));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Save a change, then reload so the page shows what the database holds.
  async function save(method: "POST" | "PATCH" | "DELETE", body: object, done: string) {
    try {
      await apiRequest("admin/index.php", { method, body: JSON.stringify(body) });
      toast.success(done);
      await load();
      return true;
    } catch (error) {
      toast.error(errorText(error, "Could not save the change."));
      return false;
    }
  }

  async function handleLogout() {
    try {
      await signOut();
      void navigate({ to: "/login" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not log out.");
    }
  }

  const stats: { label: string; value: number; icon: LucideIcon }[] = [
    { label: "Registered Students", value: accounts.length, icon: Users },
    { label: "Active Students", value: accounts.filter((a) => a.account_status === "Active").length, icon: UserCheck },
    { label: "Available Skills", value: skills.length, icon: BookOpen },
  ];

  const match = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());
  const visibleAccounts = accounts.filter((a) => match(`${a.full_name} ${a.student_id} ${a.email} ${a.department_name}`, accountQuery));
  const visibleSkills = skills.filter((s) => match(s.skill_name, skillQuery));

  async function handleAddSkill(event: FormEvent) {
    event.preventDefault();
    const name = newSkill.trim();
    if (!name) return;
    if (await save("POST", { skill_name: name }, `${name} added to predefined skills`)) setNewSkill("");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface">
        <p className="text-sm text-muted-foreground">Loading admin data...</p>
        <Button size="sm" variant="outline" onClick={() => void load()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" aria-label="CampusHub home">
              <Logo />
            </Link>
            <span className="rounded-md bg-navy px-2 py-0.5 text-xs font-semibold text-navy-foreground">Admin</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut /> Log out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <h1 className="text-2xl font-bold sm:text-[1.7rem]">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage student accounts and the predefined skill list.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-card p-4 shadow-(--shadow-card) sm:p-5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                <s.icon className="size-4" />
              </span>
              <p className="mt-3 font-display text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground sm:text-sm">{s.label}</p>
            </div>
          ))}
        </div>

        <Panel title="Recent Registrations">
          <ul className="grid gap-x-6 sm:grid-cols-2">
            {accounts.slice(0, 6).map((a) => (
              <li key={a.user_id} className="flex items-center gap-3 border-b border-border py-2.5">
                <StudentAvatar src="" name={a.full_name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{a.full_name}</p>
                  <p className="truncate text-xs text-muted-foreground">{a.department_name}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{joinedDate(a.created_at)}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Tabs defaultValue="students">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="students"><GraduationCap className="mr-1.5 size-4" /> Student Accounts</TabsTrigger>
            <TabsTrigger value="skills"><BookOpen className="mr-1.5 size-4" /> Predefined Skills</TabsTrigger>
          </TabsList>

          <TabsContent value="students" className="mt-4">
            <Panel>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-base font-semibold">Student Accounts</h2>
                <SearchBox value={accountQuery} onChange={setAccountQuery} label="Search students" />
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleAccounts.length === 0 ? <NoRows colSpan={7} text="No students match your search." /> : null}
                  {visibleAccounts.map((a) => (
                    <TableRow key={a.user_id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <StudentAvatar src="" name={a.full_name} size="sm" />
                          <div className="min-w-0">
                            <p className="font-medium whitespace-nowrap">{a.full_name}</p>
                            <p className="text-xs text-muted-foreground">{a.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="tabular-nums">{a.student_id}</TableCell>
                      <TableCell className="min-w-36">{a.department_name}</TableCell>
                      <TableCell>{a.semester}</TableCell>
                      <TableCell className="whitespace-nowrap">{joinedDate(a.created_at)}</TableCell>
                      <TableCell><StatusPill status={a.account_status} /></TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          {a.account_status === "Active" ? (
                            <ConfirmDialog
                              trigger={<Button size="sm" variant="outline">Deactivate</Button>}
                              title={`Deactivate ${a.full_name}?`}
                              description="The student will not be able to sign in until the account is reactivated."
                              confirmLabel="Deactivate account"
                              destructive
                              onConfirm={() => void save("PATCH", { user_id: a.user_id, account_status: "Inactive" }, `${a.full_name} deactivated`)}
                            />
                          ) : (
                            <Button size="sm" variant="outline" onClick={() => void save("PATCH", { user_id: a.user_id, account_status: "Active" }, `${a.full_name} reactivated`)}>
                              Reactivate
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Panel>
          </TabsContent>

          <TabsContent value="skills" className="mt-4">
            <Panel>
              <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <h2 className="text-base font-semibold">Predefined Skills</h2>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <SearchBox value={skillQuery} onChange={setSkillQuery} label="Search skills" />
                  <form onSubmit={handleAddSkill} className="flex gap-2">
                    <Input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="New skill name" aria-label="New skill name" maxLength={60} className="sm:w-56" />
                    <Button type="submit" disabled={!newSkill.trim()}><Plus /> Add</Button>
                  </form>
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Skill</TableHead>
                    <TableHead>Student listings</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleSkills.length === 0 ? <NoRows colSpan={3} text="No skills match your search." /> : null}
                  {visibleSkills.map((skill) => (
                    <TableRow key={skill.skill_id}>
                      <TableCell className="font-medium">{skill.skill_name}</TableCell>
                      <TableCell>{skill.total_students}</TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          {Number(skill.total_students) > 0 ? (
                            <span className="text-xs text-muted-foreground">In use</span>
                          ) : (
                            <ConfirmDialog
                              trigger={<Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">Remove</Button>}
                              title="Remove this skill?"
                              description={`"${skill.skill_name}" will no longer be available for students to select.`}
                              confirmLabel="Remove skill"
                              destructive
                              onConfirm={() => void save("DELETE", { skill_id: skill.skill_id }, `${skill.skill_name} removed`)}
                            />
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Panel>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
