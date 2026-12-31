"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { UserButton } from "@clerk/nextjs";
import {
  AlertTriangle,
  ArrowLeftRight,
  Bell,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import { api } from "@convex/_generated/api";
import Logo from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { isClerkReady } from "@/components/providers/AppProviders";
import { useBackendStatus, useSafeMutation, useSafeQuery } from "@/lib/backend";
import { timeAgo } from "@/lib/config";

export interface SidebarNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
}

interface DashboardShellProps {
  workspace: "freelancer" | "client" | "admin";
  title: string;
  subtitle?: string;
  navItems: SidebarNavItem[];
  children: React.ReactNode;
}

export default function DashboardShell({
  workspace,
  title,
  subtitle,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { fullyConnected } = useBackendStatus();

  const me = useSafeQuery<any>(api.users.me, {});
  const isAdmin = me?.role === "admin";
  const notifications = useSafeQuery<any[]>(api.notifications.listMine, {});
  const unreadCount = useSafeQuery<number>(api.notifications.unreadCount, {}) ?? 0;
  const markRead = useSafeMutation(api.notifications.markRead);
  const markAllRead = useSafeMutation(api.notifications.markAllRead);

  const labelMap = {
    freelancer: "Freelancer Workspace",
    client: "Client Workspace",
    admin: "Admin Console",
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-[74px] items-center justify-between border-b border-white/10 px-6">
        <Link href="/" onClick={() => setDrawerOpen(false)}>
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded-full p-1.5 text-neutral-400 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-5 pb-2">
        <span className="inline-flex rounded-full border border-accent-soft/30 bg-accent/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-accent-soft">
          {labelMap[workspace]}
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3 ctrl-scroll">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== `/${workspace}` && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={cn(
                "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-accent text-white shadow-ctrl-glow"
                  : "text-neutral-300 hover:bg-white/5 hover:text-white",
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-bold text-ink">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Quick workspace switcher */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-2 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-neutral-500">
          <ArrowLeftRight className="h-3 w-3" /> Switch Workspace
        </div>
        <div className={cn("grid gap-1.5", isAdmin ? "grid-cols-3" : "grid-cols-2")}>
          {(isAdmin
            ? (["freelancer", "client", "admin"] as const)
            : (["freelancer", "client"] as const)
          ).map((ws) => (
            <Link
              key={ws}
              href={`/${ws}`}
              onClick={() => setDrawerOpen(false)}
              className={cn(
                "rounded-lg border py-1.5 text-center font-mono text-[10px] font-semibold capitalize transition-colors",
                workspace === ws
                  ? "border-accent-soft/50 bg-accent/20 text-accent-soft"
                  : "border-white/10 bg-white/5 text-neutral-400 hover:text-white",
              )}
            >
              {ws === "freelancer" ? "Pro" : ws}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ink text-white">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/10 bg-panel lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink-deep/80 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 border-r border-white/10 bg-panel shadow-ctrl-card">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[74px] items-center justify-between gap-4 border-b border-white/10 bg-ink/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold text-white sm:text-xl">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden truncate text-xs text-neutral-400 sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/explore/services"
              className="hidden rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:border-accent-soft hover:text-accent-soft sm:inline-flex"
            >
              Marketplace
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-neutral-200 transition-colors hover:border-accent-soft hover:text-white"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-ink" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-white/15 bg-panel shadow-ctrl-card">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                    <span className="text-sm font-semibold text-white">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markAllRead({}).catch(() => {})}
                        className="text-xs font-medium text-accent-soft hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-white/5 ctrl-scroll">
                    {(notifications ?? []).length === 0 ? (
                      <p className="p-5 text-center text-xs text-neutral-400">
                        You&apos;re all caught up.
                      </p>
                    ) : (
                      (notifications ?? []).slice(0, 10).map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          onClick={() => {
                            markRead({ id: n._id }).catch(() => {});
                            setNotifOpen(false);
                          }}
                          className={cn(
                            "block w-full px-4 py-3 text-left transition-colors hover:bg-white/5",
                            !n.read && "bg-accent/10",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white">
                              {n.title}
                            </span>
                            <span className="text-[10px] text-neutral-500">
                              {timeAgo(n.createdAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-neutral-400">
                            {n.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {isClerkReady ? (
              <UserButton
                appearance={{
                  elements: { avatarBox: "h-9 w-9 ring-2 ring-accent/60" },
                }}
              />
            ) : (
              <Link
                href="/sign-in"
                className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        {!fullyConnected && (
          <div className="mx-4 mt-4 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 sm:mx-6 lg:mx-8">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <strong>Live backend pending connection:</strong> Create your{" "}
              <strong>CTRLPASS</strong> projects on Clerk &amp; Convex, populate{" "}
              <code className="rounded bg-black/30 px-1">.env.local</code>, and run{" "}
              <code className="rounded bg-black/30 px-1">npx convex dev</code> to activate
              real-time persistence and auth.
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
