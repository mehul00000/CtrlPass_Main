"use client";

import { useMutation, useQuery } from "convex/react";
import { useAuth, useUser } from "@clerk/nextjs";
import { isClerkReady, isConvexReady } from "@/components/providers/AppProviders";

/**
 * Safe hook wrapper so components render gracefully both when live Clerk + Convex
 * CTRLPASS projects are connected AND before env vars are linked.
 */
export function useBackendStatus() {
  return {
    clerkReady: isClerkReady,
    convexReady: isConvexReady,
    fullyConnected: isClerkReady && isConvexReady,
  };
}

export function useSafeQuery<T = any>(fnRef: any, args: any): T | undefined {
  if (!isConvexReady || !isClerkReady) {
    return undefined;
  }
  const safeArgs = args === "skip" ? "skip" : Array.isArray(args) || args == null ? {} : args;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return useQuery(fnRef, safeArgs) as T | undefined;
}

export function useSafeMutation(fnRef: any) {
  if (!isConvexReady || !isClerkReady) {
    return async () => {
      throw new Error(
        "Connect your live Clerk and Convex CTRLPASS projects in .env.local to perform this action.",
      );
    };
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return useMutation(fnRef);
}

export function useSafeClerkUser() {
  if (!isClerkReady) {
    return { isSignedIn: false, isLoaded: true, user: null };
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const auth = useAuth();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const usr = useUser();
  return {
    isSignedIn: Boolean(auth.isSignedIn),
    isLoaded: auth.isLoaded && usr.isLoaded,
    user: usr.user,
  };
}
