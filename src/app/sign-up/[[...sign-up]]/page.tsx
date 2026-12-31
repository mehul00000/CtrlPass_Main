"use client";

import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import Logo from "@/components/ui/Logo";
import { isClerkReady } from "@/components/providers/AppProviders";

export default function SignUpPage() {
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
          <SignUp
            routing="path"
            path="/sign-up"
            signInUrl="/sign-in"
            fallbackRedirectUrl="/onboarding"
          />
        ) : (
          <div className="w-full rounded-[2rem] border border-white/10 bg-panel p-8 text-center shadow-ctrl-card">
            <h1 className="font-display text-2xl font-bold text-white">
              Connect Clerk to Register
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-neutral-300">
              Add your <strong className="text-accent-soft">CTRLPASS</strong> Clerk keys to{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">.env.local</code>{" "}
              to enable live email, passwordless, and Google sign-up.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              Back to Home
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
