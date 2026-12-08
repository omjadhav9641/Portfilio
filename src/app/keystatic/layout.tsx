import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function KeystaticLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className="min-h-[100svh] bg-white text-black"
      style={{ colorScheme: "light" }}
    >
      {children}
    </div>
  );
}
