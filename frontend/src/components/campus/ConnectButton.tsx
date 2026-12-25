import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Clock, MessageSquare, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Student } from "@/data/types";
import { useAppStore } from "@/store/app-store";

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
  const [loading, setLoading] = useState(false);

  const relation = relations[student.id];
  const firstName = student.name.split(" ")[0] ?? student.name;

  const handleSendRequest = async () => {
    try {
      setLoading(true);
      await sendRequest(student.id);
      toast.success(`Connection request sent to ${firstName}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to send request",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async () => {
    try {
      setLoading(true);
      await acceptRequest(student.id);
      toast.success(`You and ${firstName} are now connected`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to accept request",
      );
    } finally {
      setLoading(false);
    }
  };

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
        onClick={handleAcceptRequest}
        disabled={loading}
      >
        <Check /> {loading ? "Accepting..." : "Accept request"}
      </Button>
    );
  }

  return (
    <Button
      size={size}
      className={className}
      onClick={handleSendRequest}
      disabled={loading}
    >
      <UserPlus /> {loading ? "Sending..." : "Connect"}
    </Button>
  );
}