"use client";

import { useEffect, useMemo } from "react";
import { ClerkProvider, useAuth, useUser } from "@clerk/nextjs";
import { ConvexReactClient, useMutation } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { api } from "@convex/_generated/api";
import { ToastProvider } from "@/components/ui/Toast";

const clerkPubKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL ?? "";

export const isClerkReady = Boolean(
  clerkPubKey && !clerkPubKey.includes("...") && clerkPubKey.startsWith("pk_"),
);
export const isConvexReady = Boolean(
  convexUrl && !convexUrl.includes("your-deployment") && convexUrl.startsWith("http"),
);

function ClerkConvexUserSync() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const syncUser = useMutation(api.users.syncFromClerk);

  useEffect(() => {
    if (!isSignedIn || !user) return;
    syncUser({
      email: user.primaryEmailAddress?.emailAddress ?? "",
      name: user.fullName ?? user.username ?? "CtrlPass Member",
      avatarUrl: user.imageUrl,
    }).catch((err) => {
      console.error("[CtrlPass] Failed to sync Clerk user to Convex:", err);
    });
  }, [isSignedIn, user, syncUser]);

  return null;
}

const clerkAppearance = {
  variables: {
    colorPrimary: "#cd1c18",
    colorBackground: "#2b0008",
    colorInputBackground: "#230007",
    colorInputText: "#ffffff",
    colorText: "#ffffff",
    colorTextSecondary: "#a3a3a3",
    colorDanger: "#ef4444",
    borderRadius: "1rem",
  },
  elements: {
    card: "border border-white/10 shadow-[0_16px_48px_rgba(0,0,0,0.6)] bg-[#2b0008]",
    headerTitle: "text-white font-bold",
    headerSubtitle: "text-neutral-400",
    socialButtonsBlockButton:
      "border border-white/15 bg-white/5 hover:bg-white/10 text-white",
    formButtonPrimary:
      "bg-[#cd1c18] hover:bg-[#e02a26] text-white font-semibold rounded-full",
    footerActionLink: "text-[#ffa896] hover:text-white",
    formFieldInput:
      "bg-[#230007] border border-white/15 text-white focus:border-[#ffa896]",
  },
};

function ConvexWrapper({ children }: { children: React.ReactNode }) {
  const client = useMemo(() => {
    if (!isConvexReady) return null;
    return new ConvexReactClient(convexUrl);
  }, []);

  if (!client) return <>{children}</>;

  return (
    <ConvexProviderWithClerk client={client} useAuth={useAuth}>
      <ClerkConvexUserSync />
      {children}
    </ConvexProviderWithClerk>
  );
}

export default function AppProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isClerkReady) {
    return <ToastProvider>{children}</ToastProvider>;
  }

  return (
    <ClerkProvider publishableKey={clerkPubKey} appearance={clerkAppearance}>
      <ConvexWrapper>
        <ToastProvider>{children}</ToastProvider>
      </ConvexWrapper>
    </ClerkProvider>
  );
}
