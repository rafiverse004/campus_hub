import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/campus/EmptyState";
import { NotificationIcon } from "@/components/campus/NotificationIcon";
import { PageHeader } from "@/components/campus/PageHeader";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/_student/notifications")({
  head: () => pageHead("Notifications", "Connection requests, accepted requests and new messages on CampusHub."),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  function report(action: Promise<void>) {
    action.catch((error) => {
      toast.error(error instanceof Error ? error.message : "Could not update notifications.");
    });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Notifications"
        description={unreadCount > 0 ? `You have ${unreadCount} unread ${unreadCount === 1 ? "notification" : "notifications"}.` : "You are all caught up."}
        actions={
          <Button variant="outline" size="sm" disabled={unreadCount === 0} onClick={() => report(markAllNotificationsRead())}>
            <CheckCheck /> Mark all as read
          </Button>
        }
      />
      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="Requests, accepted connections and new messages will show up here." />
      ) : (
        <ul className="overflow-hidden rounded-xl border border-border bg-card shadow-(--shadow-card)">
          {notifications.map((n) => {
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
                <NotificationIcon type={n.type} />
                <div className="min-w-0 flex-1 text-sm">
                  <p>{n.text}</p>
                  <p className="text-xs text-muted-foreground">{n.time}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-2">
                  {n.type === "message" ? (
                    <Button asChild size="xs" variant="ghost" onClick={() => report(markNotificationRead(n.id))}>
                      <Link to="/messages" >Open</Link>
                    </Button>
                  ) : (
                    <Button asChild size="xs" variant="ghost" onClick={() => report(markNotificationRead(n.id))}>
                      <Link to="/connections" search={{ tab: n.type === "request" ? "pending" : "connections" }}>View</Link>
                    </Button>
                  )}
                  {!n.read ? (
                    <Button size="xs" variant="outline" onClick={() => report(markNotificationRead(n.id))}>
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
