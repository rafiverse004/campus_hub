import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Flag, GraduationCap, LogOut, Plus, Search, Trash2, UserCheck, Users, type LucideIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/campus/ConfirmDialog";
import { Logo } from "@/components/campus/Logo";
import { Panel } from "@/components/campus/PageHeader";
import { StudentAvatar } from "@/components/campus/StudentAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminReports, adminStudents, platformStats, type AccountStatus } from "@/data/admin";
import { SKILLS } from "@/data/constants";
import { students } from "@/data/students";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [...pageHead("Admin Dashboard", "CampusHub admin: student accounts, predefined skills and reported profiles.").meta, { name: "robots", content: "noindex" }],
  }),
  component: AdminPage,
});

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
  // Backend hand-off: these three lists map to GET /api/admin/students, /skills and /reports.
  const [accounts, setAccounts] = useState(adminStudents);
  const [skills, setSkills] = useState<string[]>([...SKILLS]);
  const [reports, setReports] = useState(adminReports);
  const [accountQuery, setAccountQuery] = useState("");
  const [skillQuery, setSkillQuery] = useState("");
  const [reportQuery, setReportQuery] = useState("");
  const [newSkill, setNewSkill] = useState("");

  const activeInList = accounts.filter((a) => a.status === "Active").length;
  const removedCount = adminStudents.length - accounts.length;
  const suspendedCount = accounts.length - activeInList;

  const stats: { label: string; value: string; icon: LucideIcon }[] = [
    { label: "Total Registered Students", value: (platformStats.registeredStudents - removedCount).toLocaleString("en-US"), icon: Users },
    { label: "Active Students", value: (platformStats.activeStudents - removedCount - suspendedCount + 1).toLocaleString("en-US"), icon: UserCheck },
    { label: "Available Skills", value: String(skills.length), icon: BookOpen },
    { label: "Open Reports", value: String(reports.length), icon: Flag },
  ];

  const match = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());
  const visibleAccounts = accounts.filter((a) => match(`${a.name} ${a.studentId} ${a.email} ${a.department}`, accountQuery));
  const visibleSkills = skills.filter((s) => match(s, skillQuery));
  const visibleReports = reports.filter((r) => {
    const name = accounts.find((a) => a.id === r.studentId)?.name ?? "";
    return match(`${name} ${r.type} ${r.reason} ${r.reportedBy}`, reportQuery);
  });

  function setStatus(id: string, status: AccountStatus) {
    setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  function removeAccount(id: string) {
    setAccounts((prev) => prev.filter((a) => a.id !== id));
    setReports((prev) => prev.filter((r) => r.studentId !== id));
  }

  function handleAddSkill(event: FormEvent) {
    event.preventDefault();
    const name = newSkill.trim();
    if (!name) return;
    if (skills.some((s) => s.toLowerCase() === name.toLowerCase())) {
      toast.error("That skill already exists");
      return;
    }
    setSkills((prev) => [...prev, name]);
    setNewSkill("");
    toast.success(`${name} added to predefined skills`);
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
          <Button asChild variant="ghost" size="sm">
            <Link to="/">
              <LogOut /> Log out
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <h1 className="text-2xl font-bold sm:text-[1.7rem]">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sample figures for demonstration. Actions here are not saved.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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
              <li key={a.id} className="flex items-center gap-3 border-b border-border py-2.5">
                <StudentAvatar src={a.avatar} name={a.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{a.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{a.department}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{a.joined}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Tabs defaultValue="students">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="students"><GraduationCap className="mr-1.5 size-4" /> Student Accounts</TabsTrigger>
            <TabsTrigger value="skills"><BookOpen className="mr-1.5 size-4" /> Predefined Skills</TabsTrigger>
            <TabsTrigger value="reports"><Flag className="mr-1.5 size-4" /> Reported Content ({reports.length})</TabsTrigger>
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
                    <TableRow key={a.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <StudentAvatar src={a.avatar} name={a.name} size="sm" />
                          <div className="min-w-0">
                            <p className="font-medium whitespace-nowrap">{a.name}</p>
                            <p className="text-xs text-muted-foreground">{a.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="tabular-nums">{a.studentId}</TableCell>
                      <TableCell className="min-w-36">{a.department}</TableCell>
                      <TableCell>{a.semester}</TableCell>
                      <TableCell className="whitespace-nowrap">{a.joined}</TableCell>
                      <TableCell><StatusPill status={a.status} /></TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          {a.status === "Active" ? (
                            <ConfirmDialog
                              trigger={<Button size="sm" variant="outline">Suspend</Button>}
                              title={`Suspend ${a.name}?`}
                              description="The student will not be able to sign in until the account is reactivated."
                              confirmLabel="Suspend account"
                              destructive
                              onConfirm={() => { setStatus(a.id, "Suspended"); toast(`${a.name} suspended`); }}
                            />
                          ) : (
                            <Button size="sm" variant="outline" onClick={() => { setStatus(a.id, "Active"); toast.success(`${a.name} reactivated`); }}>
                              Reactivate
                            </Button>
                          )}
                          <ConfirmDialog
                            trigger={
                              <Button size="icon-sm" variant="ghost" aria-label={`Remove ${a.name}`} className="text-destructive hover:text-destructive">
                                <Trash2 />
                              </Button>
                            }
                            title={`Remove ${a.name}'s account?`}
                            description="The account, its skills and its connections will be deleted. This cannot be undone."
                            confirmLabel="Remove account"
                            destructive
                            onConfirm={() => { removeAccount(a.id); toast(`${a.name}'s account removed`); }}
                          />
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
                    <TableHead>Students teaching</TableHead>
                    <TableHead>Students learning</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleSkills.length === 0 ? <NoRows colSpan={4} text="No skills match your search." /> : null}
                  {visibleSkills.map((skill) => (
                    <TableRow key={skill}>
                      <TableCell className="font-medium">{skill}</TableCell>
                      <TableCell>{students.filter((s) => s.teach.some((t) => t.skill === skill)).length}</TableCell>
                      <TableCell>{students.filter((s) => s.learn.some((t) => t.skill === skill)).length}</TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <ConfirmDialog
                            trigger={<Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">Remove</Button>}
                            title="Remove this skill?"
                            description={`"${skill}" will no longer be available for students to select.`}
                            confirmLabel="Remove skill"
                            destructive
                            onConfirm={() => { setSkills((prev) => prev.filter((s) => s !== skill)); toast(`${skill} removed`); }}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Panel>
          </TabsContent>

          <TabsContent value="reports" className="mt-4">
            <Panel>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-base font-semibold">Inappropriate Profiles and Skill Listings</h2>
                <SearchBox value={reportQuery} onChange={setReportQuery} label="Search reports" />
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reported student</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Reported by</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleReports.length === 0 ? (
                    <NoRows colSpan={6} text={reports.length === 0 ? "No open reports. Everything has been reviewed." : "No reports match your search."} />
                  ) : null}
                  {visibleReports.map((r) => {
                    const account = accounts.find((a) => a.id === r.studentId);
                    if (!account) return null;
                    return (
                      <TableRow key={r.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <StudentAvatar src={account.avatar} name={account.name} size="sm" />
                            <span className="font-medium whitespace-nowrap">{account.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">{r.type}</TableCell>
                        <TableCell className="min-w-56">{r.reason}</TableCell>
                        <TableCell className="whitespace-nowrap">{r.reportedBy}</TableCell>
                        <TableCell className="whitespace-nowrap">{r.date}</TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => { setReports((prev) => prev.filter((x) => x.id !== r.id)); toast(`Report about ${account.name} dismissed`); }}>
                              Dismiss
                            </Button>
                            <ConfirmDialog
                              trigger={<Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">{r.type === "Profile" ? "Suspend profile" : "Remove listing"}</Button>}
                              title={r.type === "Profile" ? `Suspend ${account.name}'s profile?` : `Remove ${account.name}'s skill listing?`}
                              description={r.type === "Profile" ? "The profile will be hidden from other students until it is reviewed." : "The reported skill listing will be removed from the student's profile."}
                              confirmLabel={r.type === "Profile" ? "Suspend profile" : "Remove listing"}
                              destructive
                              onConfirm={() => {
                                if (r.type === "Profile") setStatus(account.id, "Suspended");
                                setReports((prev) => prev.filter((x) => x.id !== r.id));
                                toast(r.type === "Profile" ? `${account.name}'s profile suspended` : `Listing removed from ${account.name}'s profile`);
                              }}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Panel>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
