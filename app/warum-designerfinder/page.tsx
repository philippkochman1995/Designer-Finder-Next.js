import HowItWorksPage from "@/legacy-pages/HowItWorks";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "So funktioniert DesignerFinder",
  description: "Erfahre, wie du als Designer:in auf DesignerFinder gefunden wirst.",
  path: "/warum-designerfinder",
});

export default function WarumDesignerFinderRoute() {
  return <HowItWorksPage />;
}

