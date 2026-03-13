import SharedFavoritesPage from "@/legacy-pages/SharedFavorites";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Geteilte Merkliste",
  description: "Geteilte Merkliste auf DesignerFinder.",
  path: "/merkliste/s",
  noindex: true,
});

export default function SharedMerklisteRoute() {
  return <SharedFavoritesPage />;
}

