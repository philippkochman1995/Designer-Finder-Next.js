import AgbPage from "@/legacy-pages/AGB";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "AGB",
  description: "Allgemeine Geschäftsbedingungen von DesignerFinder.",
  path: "/agb",
});

export default function AgbRoute() {
  return <AgbPage />;
}

