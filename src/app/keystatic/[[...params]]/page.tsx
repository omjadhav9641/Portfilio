import type { Metadata } from "next";
import KeystaticPage from "../keystatic";

export const metadata: Metadata = {
  title: "CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <KeystaticPage />;
}
