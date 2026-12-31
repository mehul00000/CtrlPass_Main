"use client";

import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import Logo from "@/components/ui/Logo";
import { isClerkReady } from "@/components/providers/AppProviders";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(205,28,24,0.28),transparent_60%)]"
      />
      <div className="relative z-10 flex w-full max-w-md flex-col items-center">
        <Link href="/" className="mb-8">
          <Logo showTagline />
        </Link>

        {isClerkReady ? (
          <SignIn
            routing="path"
            path="/sign-in"
            signUpUrl="/sign-up"
            fallbackRedirectUrl="/onboarding"
          />
        ) : (
          <div className="w-full rounded-[2rem] border border-white/10 bg-panel p-8 text-center shadow-ctrl-card">
            <h1 className="font-display text-2xl font-bold text-white">
              Connect Clerk Authentication
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-neutral-300">
              Create a project named <strong className="text-accent-soft">CTRLPASS</strong> in
              Clerk Dashboard (with Google OAuth &amp; Email enabled), then add{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">
                NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
              </code>{" "}
              and{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">
                CLERK_SECRET_KEY
              </code>{" "}
              to <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">.env.local</code>.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                href="/freelancer"
                className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-hover"
              >
                Preview Freelancer Dashboard
              </Link>
              <Link
                href="/client"
                className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-accent-soft"
              >
                Preview Client Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
