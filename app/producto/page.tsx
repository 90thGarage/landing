import type { Metadata } from "next";
import { Main } from "../components/Main";

export const metadata: Metadata = {
  title: "Diseño de producto y UX",
  description:
    "Rediseñamos productos digitales complejos para que sean más claros, fáciles de usar y simples de implementar.",
  alternates: {
    canonical: "/producto",
  },
};

export default function ProductServicePage() {
  return <Main servicePage="product" />;
}
