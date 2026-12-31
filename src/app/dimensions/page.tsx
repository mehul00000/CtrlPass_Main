import type { Metadata } from "next";
import DimensionsCtrlPassPage from "@/components/landing/DimensionsXebure";

export const metadata: Metadata = {
  title: "Dimensions — CtrlPass Landing Experiment",
  description:
    "A CtrlPass landing experiment: parallax masonry, horizontal axis-shift storytelling, an exploding capability grid and an endless project archive.",
  alternates: { canonical: "/dimensions" },
};

export default function DimensionsPage() {
  return <DimensionsCtrlPassPage />;
}
