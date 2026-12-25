import { toast } from "sonner";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Inbox, MessageSquare, Users } from "lucide-react";
import { EmptyState } from "@/components/campus/EmptyState";
import { NotificationIcon } from "@/components/campus/NotificationIcon";
import { Panel } from "@/components/campus/PageHeader";
import { RequestActions, StudentLink } from "@/components/campus/RequestRow";
import { StatusBadge } from "@/components/campus/StatusBadge";
import { StudentAvatar } from "@/components/campus/StudentAvatar";
import { StudentCard } from "@/components/campus/StudentCard";
import { Button } from "@/components/ui/button";
import { recommendStudents } from "@/lib/matching";
import { pageHead } from "@/lib/seo";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/_student/dashboard")({
  head: () => pageHead("Dashboard", "Your CampusHub dashboard: recommended students, requests, messages and notifications."),
  component: DashboardPage,
});

function SeeAll({ to, label }: { to: "/discover" | "/connections" | "/messages" | "/notifications"; label: string }) {
  return (
    <Link to={to} className="text-sm font-medium text-primary hover:underline">
      {label}
    </Link>
  );
}

function DashboardPage() {
  const {
    me,
    students,
    studentsLoaded,
    mySkills,
    relations,
    previews,
    unread,
    notifications,
    markNotificationRead,
  } = useAppStore();
  const firstName = me.name.split(" ")[0] ?? me.name;

  const recommended = recommendStudents(
    students.filter((s) => !relations[s.id]),
    mySkills.teach,
    mySkills.learn,
  ).slice(0, 3);
  const incoming = students.filter((s) => relations[s.id] === "incoming").slice(0, 3);
  const recentChats = students
    .filter((s) => relations[s.id] === "connected" && previews[s.id])
    .sort((a, b) => (previews[b.id]?.at ?? 0) - (previews[a.id]?.at ?? 0))
    .slice(0, 3);
  const latestNotifications = notifications.slice(0, 4);
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Until the first load finishes, zero counts and empty lists would be wrong.
  if (!studentsLoaded) {
    return <p className="text-sm text-muted-foreground">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-[1.7rem]">Welcome back, {firstName}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here is what is happening with your connections today.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Profile Overview" className="lg:col-span-1">
          <div className="flex items-center gap-4">
            <StudentAvatar src={me.avatar} name={me.name} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-base font-semibold">{me.name}</p>
              <p className="truncate text-sm text-muted-foreground">{me.department}</p>
              <p className="text-sm text-muted-foreground">Semester {me.semester}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <StatusBadge status={me.availability} />
            <Button asChild size="sm" variant="outline">
              <Link to="/settings">Edit profile</Link>
            </Button>
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
            {[
              ["Teaching", mySkills.teach.length],
              ["Learning", mySkills.learn.length],
              ["Connections", Object.values(relations).filter((r) => r === "connected").length],
            ].map(([label, value]) => (
              <div key={label}>
                <dd className="font-display text-xl font-bold">{value}</dd>
                <dt className="text-xs text-muted-foreground">{label}</dt>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel
          title="Notifications"
          className="lg:col-span-2"
          action={
            <span className="flex items-center gap-3">
              {unreadCount > 0 ? (
                <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                  {unreadCount} unread
                </span>
              ) : null}
              <SeeAll to="/notifications" label="View all" />
            </span>
          }
        >
          {latestNotifications.length === 0 ? (
            <EmptyState icon={Bell} title="No notifications" description="You are all caught up." />
          ) : (
            <ul className="divide-y divide-border">
              {latestNotifications.map((n) => {
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id).catch((error) => {
                          toast.error(error instanceof Error ? error.message : "Could not mark as read.");
                        });
                      }}
                      className="flex w-full items-center gap-3 py-2.5 text-left"
                    >
                      <span
                        className={`size-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-primary"}`}
                        aria-label={n.read ? undefined : "Unread"}
                      />
                      <NotificationIcon type={n.type} />
                      <span className="min-w-0 flex-1 text-sm">
                        {n.text}
                        <span className="block text-xs text-muted-foreground">{n.time}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Recommended Students</h2>
            <p className="text-sm text-muted-foreground">Matched with the skills you teach and want to learn.</p>
          </div>
          <SeeAll to="/discover" label="Browse all" />
        </div>
        {recommended.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No recommendations yet"
            description={
              mySkills.teach.length + mySkills.learn.length === 0
                ? "Add skills you can teach or want to learn and we will suggest students who match."
                : "No new students match your skills right now."
            }
            action={
              <Button asChild size="sm">
                <Link to="/skills">Manage my skills</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recommended.map((s) => (
              <StudentCard key={s.id} student={s} />
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recent Connection Requests" action={<SeeAll to="/connections" label="View all" />}>
          {incoming.length === 0 ? (
            <EmptyState icon={Inbox} title="No pending requests" description="New connection requests will appear here." />
          ) : (
            <ul className="divide-y divide-border">
              {incoming.map((s) => (
                <li key={s.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <StudentAvatar src={s.avatar} name={s.name} />
                    <div className="min-w-0">
                      <StudentLink student={s} className="block truncate text-sm font-semibold hover:text-primary" />
                      <p className="truncate text-xs text-muted-foreground">
                        {s.department} · Semester {s.semester}
                      </p>
                    </div>
                  </div>
                  <RequestActions student={s} className="sm:w-44" />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent Messages" action={<SeeAll to="/messages" label="Open messages" />}>
          {recentChats.length === 0 ? (
            <EmptyState icon={MessageSquare} title="No messages yet" description="Conversations with your connections will appear here." />
          ) : (
            <ul className="divide-y divide-border">
              {recentChats.map((s) => {
                const last = previews[s.id];
                const count = unread[s.id] ?? 0;
                return (
                  <li key={s.id}>
                    <Link
                      to="/messages"
                      search={{ with: s.id }}
                      className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-accent"
                    >
                      <StudentAvatar src={s.avatar} name={s.name} status={s.availability} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{s.name}</p>
                        <p className={`truncate text-sm ${count ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                          {last?.from === "me" ? "You: " : ""}
                          {last?.text}
                        </p>
                      </div>
                      {count ? (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                          {count}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
