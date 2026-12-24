import type { NotificationType } from "@/data/types";

/** The sentence for each kind of notification. */
export function NotificationText({ type, name }: { type: NotificationType; name: string }) {
  const rest =
    type === "request"
      ? " sent you a connection request."
      : type === "accepted"
        ? " accepted your connection request."
        : " sent you a new message.";
  return (
    <span>
      <span className="font-semibold">{name}</span>
      {rest}
    </span>
  );
}
