import DatenschutzPage from "@/legacy-pages/Datenschutz";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Datenschutz",
  description: "Datenschutzerklärung von DesignerFinder.",
  path: "/datenschutz",
});

export default function DatenschutzRoute() {
  return <DatenschutzPage />;
}

