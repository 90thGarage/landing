import type { Metadata } from "next";
import { Main } from "../components/Main";

export const metadata: Metadata = {
  title: "Diseño y desarrollo web a medida",
  description:
    "Diseñamos y desarrollamos webs a medida para empresas que crecieron, cambiaron o dejaron atrás su sitio actual.",
  alternates: {
    canonical: "/web",
  },
};

export default function WebServicePage() {
  return <Main servicePage="web" />;
}
