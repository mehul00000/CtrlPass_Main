"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { UserButton } from "@clerk/nextjs";
import { LayoutDashboard, Menu, Search, X } from "lucide-react";
import { navigation } from "@/data/navigation";
import Logo from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { isClerkReady } from "@/components/providers/AppProviders";
import { useSafeClerkUser } from "@/lib/backend";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { isSignedIn } = useSafeClerkUser();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push("/explore/services");
      return;
    }
    router.push(`/explore/services?q=${encodeURIComponent(q)}`);
    setOpen(false);
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[90] h-16 transition-all duration-300 lg:h-[74px]",
          scrolled
            ? "border-b border-white/10 bg-ink/90 shadow-lg shadow-black/25 backdrop-blur-xl"
            : "bg-gradient-to-b from-ink/90 via-ink/50 to-transparent",
        )}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-6 xl:gap-8">
            <Link
              href="/"
              aria-label="CtrlPass — Home"
              className="shrink-0 transition-opacity hover:opacity-90"
            >
              <Logo />
            </Link>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
              {navigation.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-all duration-200",
                      active
                        ? "bg-accent text-white shadow-ctrl-glow"
                        : "text-neutral-300 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <form
              onSubmit={handleSearch}
              className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 transition-colors focus-within:border-accent-soft/60 xl:flex"
            >
              <Search className="h-4 w-4 text-neutral-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services, skills…"
                className="w-40 bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none xl:w-56"
              />
            </form>

            {isClerkReady && isSignedIn ? (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/onboarding"
                  className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:border-accent-soft hover:text-accent-soft sm:inline-flex"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Dashboard
                </Link>
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "h-9 w-9 ring-2 ring-accent/60",
                    },
                  }}
                />
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href="/sign-in"
                  className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:text-accent-soft"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="whitespace-nowrap rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-accent-hover hover:shadow-ctrl-glow"
                >
                  Get Started
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen menu — preserves CtrlPass's animated drawer feel */}
      <div
        className={cn(
          "fixed inset-0 z-[120] flex flex-col bg-ink/98 backdrop-blur-xl transition-all duration-300 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Logo />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSearch} className="px-6 pt-6">
          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-3">
            <Search className="h-4 w-4 text-neutral-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services, freelancers, projects…"
              className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
            />
          </div>
        </form>

        <nav className="flex flex-1 flex-col justify-center gap-2 px-6">
          {[
            ...navigation,
            { label: "Freelancer Hub", href: "/freelancer" },
            { label: "Client Hub", href: "/client" },
          ].map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-baseline gap-4 py-1.5"
            >
              <span className="font-mono text-xs text-accent-soft">
                0{i + 1}
              </span>
              <span className="font-display text-3xl font-bold tracking-tight text-white transition-colors group-hover:text-accent-soft">
                {item.label}
              </span>
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3 border-t border-white/10 p-6">
          <Link
            href="/sign-up"
            className="flex w-full items-center justify-center rounded-full bg-accent py-3.5 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            Create Free Account
          </Link>
          <Link
            href="/sign-in"
            className="flex w-full items-center justify-center rounded-full border border-white/20 py-3.5 text-sm font-semibold text-white"
          >
            Sign In
          </Link>
        </div>
      </div>
    </>
  );
}
