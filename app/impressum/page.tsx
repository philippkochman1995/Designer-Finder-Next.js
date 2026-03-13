import ImpressumPage from "@/legacy-pages/Impressum";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Impressum",
  description: "Impressum von DesignerFinder.",
  path: "/impressum",
});

export default function ImpressumRoute() {
  return <ImpressumPage />;
}

