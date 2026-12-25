import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Inbox, MessageSquare, Send, Users } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmDialog } from "@/components/campus/ConfirmDialog";
import { EmptyState } from "@/components/campus/EmptyState";
import { PageHeader } from "@/components/campus/PageHeader";
import { StudentCard } from "@/components/campus/StudentCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Student } from "@/data/types";
import { pageHead } from "@/lib/seo";
import { useAppStore } from "@/store/app-store";

const TABS = ["connections", "pending", "sent"] as const;
type Tab = (typeof TABS)[number];

export const Route = createFileRoute("/_student/connections")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () =>
    pageHead(
      "Connections",
      "Your CampusHub connections, pending requests and sent requests.",
    ),
  component: ConnectionsPage,
});

const GRID = "grid gap-5 sm:grid-cols-2 xl:grid-cols-3";

function ConnectionsPage() {
  const {
    students,
    studentsLoaded,
    relations,
    loadConnections,
    acceptRequest,
    rejectRequest,
    cancelRequest,
  } = useAppStore();

  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const tab: Tab = TABS.find((t) => t === search.tab) ?? "connections";

  const connected = students.filter((s) => relations[s.id] === "connected");
  const pending = students.filter((s) => relations[s.id] === "incoming");
  const sent = students.filter((s) => relations[s.id] === "outgoing");
  const loading = !studentsLoaded;

  async function handleRequestAction(
    action: "accept" | "reject" | "cancel",
    student: Student,
  ) {
    const run = { accept: acceptRequest, reject: rejectRequest, cancel: cancelRequest }[action];

    try {
      await run(student.id);

      if (action === "accept") {
        toast.success(`You and ${student.name} are now connected`);
      } else if (action === "reject") {
        toast.success("Connection request rejected");
      } else {
        toast.success("Connection request cancelled");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Request operation failed");
      // The request may have changed on the other side, so show the current state.
      await loadConnections().catch(() => {});
    }
  }

  return (
    <div>
      <PageHeader
        title="Connections"
        description="Manage the students you are connected with and your requests."
      />

      <Tabs
        value={tab}
        onValueChange={(value) =>
          void navigate({
            to: ".",
            search: { tab: value },
            replace: true,
          })
        }
      >
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="connections">
            My Connections ({connected.length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending Requests ({pending.length})
          </TabsTrigger>
          <TabsTrigger value="sent">
            Sent Requests ({sent.length})
          </TabsTrigger>
        </TabsList>

        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Loading connections...
          </p>
        ) : (
          <>
            <TabsContent value="connections" className="mt-5">
              {connected.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No connections yet"
                  description="Find students with the skills you are looking for and send them a request."
                  action={
                    <Button asChild size="sm">
                      <Link to="/discover">Discover Students</Link>
                    </Button>
                  }
                />
              ) : (
                <div className={GRID}>
                  {connected.map((s) => (
                    <StudentCard
                      key={s.id}
                      student={s}
                      actions={
                        <>
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="flex-1"
                          >
                            <Link
                              to="/students/$id"
                              params={{ id: s.id }}
                            >
                              View Profile
                            </Link>
                          </Button>

                          <Button asChild size="sm" className="flex-1">
                            <Link to="/messages" search={{ with: s.id }}>
                              <MessageSquare /> Message
                            </Link>
                          </Button>
                        </>
                      }
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="pending" className="mt-5">
              {pending.length === 0 ? (
                <EmptyState
                  icon={Inbox}
                  title="No pending requests"
                  description="When a student asks to connect with you, the request will appear here."
                />
              ) : (
                <div className={GRID}>
                  {pending.map((s) => (
                    <StudentCard
                      key={s.id}
                      student={s}
                      actions={
                        <div className="flex w-full gap-2">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() =>
                              handleRequestAction("accept", s)
                            }
                          >
                            Accept
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() =>
                              handleRequestAction("reject", s)
                            }
                          >
                            Reject
                          </Button>
                        </div>
                      }
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="sent" className="mt-5">
              {sent.length === 0 ? (
                <EmptyState
                  icon={Send}
                  title="No sent requests"
                  description="Requests you send to other students will appear here until they respond."
                />
              ) : (
                <div className={GRID}>
                  {sent.map((s) => (
                    <StudentCard
                      key={s.id}
                      student={s}
                      actions={
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning/15 px-2.5 py-1 text-xs font-medium">
                            <Clock className="size-3" /> Pending
                          </span>

                          <ConfirmDialog
                            trigger={
                              <Button size="sm" variant="outline">
                                Cancel Request
                              </Button>
                            }
                            title="Cancel connection request?"
                            description={`Your request to ${s.name} will be withdrawn.`}
                            confirmLabel="Cancel request"
                            destructive
                            onConfirm={() =>
                              handleRequestAction("cancel", s)
                            }
                          />
                        </div>
                      }
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}