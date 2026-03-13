import PricingPage from "@/legacy-pages/Pricing";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Preise",
  description: "Vergleiche die Mitgliedschaften Free, Plus, Studio und Agency für Designer:innen auf DesignerFinder.",
  path: "/preise",
});

export default function PreiseRoute() {
  return <PricingPage />;
}

