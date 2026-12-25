import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MessageSquare, Send, Users } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { EmptyState } from "@/components/campus/EmptyState";
import { PageHeader } from "@/components/campus/PageHeader";
import { StatusBadge } from "@/components/campus/StatusBadge";
import { StudentAvatar } from "@/components/campus/StudentAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/_student/messages")({
  validateSearch: z.object({ with: z.coerce.string().optional() }),
  head: () => pageHead("Messages", "One-to-one conversations with your CampusHub connections."),
  component: MessagesPage,
});

function MessagesPage() {
  const { students, relations, previews, threads, unread, loadThread, sendMessage } = useAppStore();
  const { with: selectedId } = Route.useSearch();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Most recent conversation first.
  const connected = students
    .filter((s) => relations[s.id] === "connected")
    .sort((a, b) => (previews[b.id]?.at ?? 0) - (previews[a.id]?.at ?? 0));
  const selected = connected.find((s) => s.id === selectedId);
  const openId = selected?.id;
  const loaded = openId ? threads[openId] : undefined;
  const thread = loaded ?? [];

  useEffect(() => {
    if (!openId) return;
    loadThread(openId).catch((error) => {
      toast.error(error instanceof Error ? error.message : "Could not load messages.");
    });
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      loadThread(openId).catch((error) => console.error("Failed to refresh messages:", error));
    }, 4000);
    return () => window.clearInterval(timer);
  }, [openId, loadThread]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [openId, thread.length]);

  async function handleSend(event: FormEvent) {
    event.preventDefault();
    if (!selected || !draft.trim() || sending) return;
    const text = draft;
    setSending(true);
    try {
      await sendMessage(selected.id, text);
      setDraft((current) => (current === text ? "" : current));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Message was not sent.");
    } finally {
      setSending(false);
    }
  }

  if (connected.length === 0) {
    return (
      <div>
        <PageHeader title="Messages" />
        <EmptyState
          icon={Users}
          title="No conversations yet"
          description="You can message students once you are connected with them."
          action={
            <Button asChild size="sm">
              <Link to="/discover">Discover Students</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Messages" description="Chat with the students you are connected with." />
      <div className="grid h-[calc(100dvh-13.5rem)] max-h-[46rem] min-h-[26rem] overflow-hidden rounded-xl border border-border bg-card shadow-(--shadow-card) md:grid-cols-[19rem_minmax(0,1fr)]">
        {/* Left panel: conversations */}
        <aside className={cn("min-h-0 flex-col border-border md:flex md:border-r", selected ? "hidden" : "flex")}>
          <p className="border-b border-border px-4 py-3 text-sm font-semibold">Conversations</p>
          <ul className="min-h-0 flex-1 overflow-y-auto" aria-label="Conversations">
            {connected.map((s) => {
              const last = previews[s.id];
              const count = unread[s.id] ?? 0;
              return (
                <li key={s.id}>
                  <Link
                    to="/messages"
                    search={{ with: s.id }}
                    className={cn(
                      "flex items-center gap-3 border-b border-border px-4 py-3 transition-colors hover:bg-accent",
                      s.id === selected?.id && "bg-secondary",
                    )}
                  >
                    <StudentAvatar src={s.avatar} name={s.name} status={s.availability} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{s.name}</p>
                      <p className={cn("truncate text-xs", count ? "font-medium text-foreground" : "text-muted-foreground")}>
                        {last ? `${last.from === "me" ? "You: " : ""}${last.text}` : "No messages yet"}
                      </p>
                    </div>
                    {count ? (
                      <span
                        className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground"
                        aria-label={`${count} unread`}
                      >
                        {count}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right panel: conversation */}
        <section className={cn("min-h-0 flex-col md:flex", selected ? "flex" : "hidden")}>
          {selected ? (
            <>
              <header className="flex items-center gap-3 border-b border-border px-4 py-3">
                <Button asChild variant="ghost" size="icon-sm" className="md:hidden">
                  <Link to="/messages" aria-label="Back to conversations">
                    <ArrowLeft />
                  </Link>
                </Button>
                <StudentAvatar src={selected.avatar} name={selected.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link
                    to="/students/$id"
                    params={{ id: selected.id }}
                    className="block truncate text-sm font-semibold hover:text-primary"
                  >
                    {selected.name}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">{selected.department}</p>
                </div>
                <StatusBadge status={selected.availability} className="hidden sm:inline-flex" />
              </header>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-surface px-4 py-4" data-testid="thread">
                {!loaded ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">Loading messages...</p>
                ) : thread.length === 0 ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    No messages yet. Say hello to {selected.name.split(" ")[0]}.
                  </p>
                ) : (
                  thread.map((m) => (
                    <div key={m.id} className={cn("flex flex-col", m.from === "me" ? "items-end" : "items-start")}>
                      <p
                        className={cn(
                          "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
                          m.from === "me"
                            ? "rounded-br-md bg-primary text-primary-foreground"
                            : "rounded-bl-md border border-border bg-card",
                        )}
                      >
                        {m.text}
                      </p>
                      <time className="mt-1 px-1 text-[11px] text-muted-foreground">{m.time}</time>
                    </div>
                  ))
                )}
                <div ref={endRef} />
              </div>

              <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-border p-3">
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type a message"
                  aria-label="Message"
                  autoComplete="off"
                  maxLength={2000}
                />
                <Button type="submit" disabled={!draft.trim() || sending}>
                  <Send /> <span className="hidden sm:inline">Send</span>
                  <span className="sr-only sm:hidden">Send</span>
                </Button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
                <MessageSquare className="size-5" />
              </span>
              <p className="mt-4 text-base font-semibold">Select a conversation</p>
              <p className="mt-1 text-sm text-muted-foreground">Choose a student on the left to see your messages.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
