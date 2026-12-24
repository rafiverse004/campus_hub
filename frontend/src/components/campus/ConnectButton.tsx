import { Link } from "@tanstack/react-router";
import { Check, Clock, MessageSquare, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Student } from "@/data/types";
import { useAppStore } from "@/store/app-store";

/**
 * The one connection control shown next to a student. What it offers depends
 * on where the two students stand: connect, request sent, accept, or message.
 */
export function ConnectButton({
  student,
  size = "sm",
  className,
}: {
  student: Student;
  size?: "sm" | "default";
  className?: string;
}) {
  const { relations, sendRequest, acceptRequest } = useAppStore();
  const relation = relations[student.id];
  const firstName = student.name.split(" ")[0] ?? student.name;

  if (relation === "connected") {
    return (
      <Button asChild size={size} variant="secondary" className={className}>
        <Link to="/messages" search={{ with: student.id }}>
          <MessageSquare /> Message
        </Link>
      </Button>
    );
  }

  if (relation === "outgoing") {
    return (
      <Button size={size} variant="outline" disabled className={className}>
        <Clock /> Request sent
      </Button>
    );
  }

  if (relation === "incoming") {
    return (
      <Button
        size={size}
        className={className}
        onClick={() => {
          acceptRequest(student.id);
          toast.success(`You and ${firstName} are now connected`);
        }}
      >
        <Check /> Accept request
      </Button>
    );
  }

  return (
    <Button
      size={size}
      className={className}
      onClick={() => {
        sendRequest(student.id);
        toast.success(`Connection request sent to ${firstName}`);
      }}
    >
      <UserPlus /> Connect
    </Button>
  );
}
