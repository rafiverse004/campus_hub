import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/campus/Logo";
import { StudentAvatar } from "@/components/campus/StudentAvatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/_student")({
  component: StudentLayout,
});

type NavPath =
  | "/dashboard"
  | "/discover"
  | "/skills"
  | "/connections"
  | "/messages"
  | "/notifications"
  | "/settings";

interface NavItem {
  to: NavPath;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

function useNavItems(): NavItem[] {
  const { relations, unread, notifications } = useAppStore();
  const pending = Object.values(relations).filter((r) => r === "incoming").length;
  const unreadMessages = Object.values(unread).reduce((sum, n) => sum + n, 0);
  const unreadNotifications = notifications.filter((n) => !n.read).length;
  return [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/discover", label: "Discover Students", icon: Search },
    { to: "/skills", label: "My Skills", icon: Sparkles },
    { to: "/connections", label: "Connections", icon: Users, badge: pending },
    { to: "/messages", label: "Messages", icon: MessageSquare, badge: unreadMessages },
    { to: "/notifications", label: "Notifications", icon: Bell, badge: unreadNotifications },
    { to: "/settings", label: "Profile Settings", icon: Settings },
  ];
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const items = useNavItems();
  return (
    <nav className="flex flex-1 flex-col gap-1" aria-label="Student">
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          {...(onNavigate ? { onClick: onNavigate } : {})}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          activeProps={{ className: "bg-secondary text-secondary-foreground" }}
        >
          <item.icon className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {item.badge ? (
            <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] leading-none font-semibold text-primary-foreground">
              {item.badge}
            </span>
          ) : null}
        </Link>
      ))}
      <Link
        to="/"
        {...(onNavigate ? { onClick: onNavigate } : {})}
        className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
      >
        <LogOut className="size-4" /> Log out
      </Link>
    </nav>
  );
}

function StudentLayout() {
  const { me, notifications } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const unreadNotifications = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-surface lg:pl-64">
      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-border bg-card px-4 py-5 lg:flex">
        <Link to="/dashboard" className="mb-6 px-2" aria-label="CampusHub dashboard">
          <Logo />
        </Link>
        <NavList />
      </aside>

      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card px-4 sm:px-6">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex w-72 flex-col px-4 py-5">
            <SheetTitle className="mb-4 px-2">
              <Logo />
            </SheetTitle>
            <NavList onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
        <Link to="/dashboard" className="lg:hidden" aria-label="CampusHub dashboard">
          <Logo />
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost" size="icon" className="relative">
            <Link to="/notifications" aria-label={`Notifications, ${unreadNotifications} unread`}>
              <Bell />
              {unreadNotifications > 0 ? (
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive ring-2 ring-card" />
              ) : null}
            </Link>
          </Button>
          <Link
            to="/settings"
            className="flex items-center gap-2.5 rounded-full py-1 pr-1 pl-1 hover:bg-accent sm:pr-3"
          >
            <StudentAvatar src={me.avatar} name={me.name} size="sm" status={me.availability} />
            <span className="hidden text-sm font-medium sm:inline">{me.name}</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
