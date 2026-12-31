"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const DASHBOARD_ROUTES = [
  "/freelancer",
  "/client",
  "/admin",
  "/onboarding",
  "/sign-in",
  "/sign-up",
  "/dimensions",
];

export default function ChromeGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (DASHBOARD_ROUTES.some((route) => pathname.startsWith(route))) return null;
  return <>{children}</>;
}
