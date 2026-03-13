import FavoritesPage from "@/legacy-pages/Favorites";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Merkliste",
  description: "Deine gemerkten Designer:innen.",
  path: "/merkliste",
  noindex: true,
});
export const dynamic = "force-dynamic";

export default function MerklisteRoute() {
  return <FavoritesPage />;
}
