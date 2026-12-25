import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Student } from "@/data/types";
import { useAppStore } from "@/store/app-store";
import { ConfirmDialog } from "./ConfirmDialog";

/** Accept and Reject buttons for an incoming connection request. */
export function RequestActions({ student, className = "" }: { student: Student; className?: string }) {
  const { acceptRequest, rejectRequest } = useAppStore();
  const firstName = student.name.split(" ")[0] ?? student.name;
  async function respond(action: (id: string) => Promise<void>, message: string) {
    try {
      await action(student.id);
      toast.success(message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Request operation failed");
    }
  }

  return (
    <div className={`flex gap-2 ${className}`}>
      <Button
        size="sm"
        className="flex-1"
        onClick={() => void respond(acceptRequest, `You and ${firstName} are now connected`)}
      >
        Accept
      </Button>
      <ConfirmDialog
        trigger={
          <Button size="sm" variant="outline" className="flex-1">
            Reject
          </Button>
        }
        title={`Reject ${firstName}'s request?`}
        description={`${student.name} will not be told, and can send you a new request later.`}
        confirmLabel="Reject request"
        destructive
        onConfirm={() => void respond(rejectRequest, `Request from ${firstName} rejected`)}
      />
    </div>
  );
}

export function StudentLink({ student, className }: { student: Student; className?: string }) {
  return (
    <Link to="/students/$id" params={{ id: student.id }} className={className}>
      {student.name}
    </Link>
  );
}
