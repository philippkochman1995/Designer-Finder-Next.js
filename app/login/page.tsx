import LoginPage from "@/legacy-pages/Login";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Anmelden",
  description: "Melde dich bei DesignerFinder an.",
  path: "/login",
  noindex: true,
});
export const dynamic = "force-dynamic";

export default function LoginRoute() {
  return <LoginPage />;
}
