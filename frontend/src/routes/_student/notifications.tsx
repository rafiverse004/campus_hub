import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, CheckCheck, MessageSquare, UserCheck, UserPlus, type LucideIcon } from "lucide-react";
import { EmptyState } from "@/components/campus/EmptyState";
import { NotificationText } from "@/components/campus/NotificationText";
import { PageHeader } from "@/components/campus/PageHeader";
import { StudentAvatar } from "@/components/campus/StudentAvatar";
import { Button } from "@/components/ui/button";
import type { NotificationType } from "@/data/types";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/_student/notifications")({
  head: () => pageHead("Notifications", "Connection requests, accepted requests and new messages on CampusHub."),
  component: NotificationsPage,
});

const ICONS: Record<NotificationType, LucideIcon> = {
  request: UserPlus,
  accepted: UserCheck,
  message: MessageSquare,
};

function NotificationsPage() {
  const { notifications, getStudent, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Notifications"
        description={unreadCount > 0 ? `You have ${unreadCount} unread ${unreadCount === 1 ? "notification" : "notifications"}.` : "You are all caught up."}
        actions={
          <Button variant="outline" size="sm" disabled={unreadCount === 0} onClick={markAllNotificationsRead}>
            <CheckCheck /> Mark all as read
          </Button>
        }
      />
      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="Requests, accepted connections and new messages will show up here." />
      ) : (
        <ul className="overflow-hidden rounded-xl border border-border bg-card shadow-(--shadow-card)">
          {notifications.map((n) => {
            const student = getStudent(n.studentId);
            if (!student) return null;
            const Icon = ICONS[n.type];
            return (
              <li
                key={n.id}
                data-read={n.read}
                className={cn(
                  "flex items-center gap-3 border-b border-border px-4 py-3.5 last:border-b-0",
                  !n.read && "bg-secondary/60",
                )}
              >
                <span className={cn("size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-primary")} />
                <span className="relative shrink-0">
                  <StudentAvatar src={student.avatar} name={student.name} />
                  <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-card">
                    <Icon className="size-3" />
                  </span>
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <NotificationText type={n.type} name={student.name} />
                  <p className="text-xs text-muted-foreground">{n.time}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-2">
                  {n.type === "message" ? (
                    <Button asChild size="xs" variant="ghost" onClick={() => markNotificationRead(n.id)}>
                      <Link to="/messages" search={{ with: student.id }}>Open</Link>
                    </Button>
                  ) : (
                    <Button asChild size="xs" variant="ghost" onClick={() => markNotificationRead(n.id)}>
                      <Link to="/connections" search={{ tab: n.type === "request" ? "pending" : "connections" }}>View</Link>
                    </Button>
                  )}
                  {!n.read ? (
                    <Button size="xs" variant="outline" onClick={() => markNotificationRead(n.id)}>
                      Mark as read
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
