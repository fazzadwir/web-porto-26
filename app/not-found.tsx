import type { Metadata } from "next";
import NotFoundView from "@/components/ui/NotFoundView";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <NotFoundView
      title={
        <>
          This page <br className="hidden md:block" />
          wandered off.
        </>
      }
      description="The link may be old, or the project may have moved. Let's get you back on track."
    />
  );
}
