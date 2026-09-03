import type { Metadata } from "next";
import { TransitionLab } from "../../components/TransitionLab";

/* PROVISIONAL — bench for the staple curtain. Delete app/lab/ together with
   components/TransitionLab.tsx once the timing is settled. Kept out of the
   sitemap and out of the index in the meantime. */
export const metadata: Metadata = {
  title: "Lab — transición de staples",
  robots: { index: false, follow: false },
};

export default function TransicionLabPage() {
  return <TransitionLab />;
}
