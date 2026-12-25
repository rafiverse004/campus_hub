import { Bell, MessageSquare, UserCheck, UserPlus, type LucideIcon } from "lucide-react";
import type { NotificationType } from "@/data/types";

const ICONS: Record<NotificationType, LucideIcon> = {
  request: UserPlus,
  accepted: UserCheck,
  message: MessageSquare,
};

export function NotificationIcon({ type }: { type: NotificationType }) {
  const Icon = ICONS[type] ?? Bell;
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
      <Icon className="size-4" />
    </span>
  );
}
