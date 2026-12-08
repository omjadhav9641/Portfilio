import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Admin Redirect",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRedirectPage() {
  redirect("/keystatic");
}
