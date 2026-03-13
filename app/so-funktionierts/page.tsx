import WhyDesignerFinderPage from "@/legacy-pages/WhyDesignerFinder";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Warum DesignerFinder",
  description: "Finde schnell und kostenlos die passende Designer:in für dein Projekt in Österreich.",
  path: "/so-funktionierts",
});

export default function SoFunktioniertsRoute() {
  return <WhyDesignerFinderPage />;
}

