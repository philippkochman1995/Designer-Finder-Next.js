import { buildMetadata } from "@/lib/seo";
import DashboardLayoutClient from "./layout-client";

export const metadata = buildMetadata({
  title: "Dashboard",
  description: "DesignerFinder Dashboard.",
  path: "/dashboard",
  noindex: true,
});
export const dynamic = "force-dynamic";

export default function DashboardRouteLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayoutClient>{children}</DashboardLayoutClient>;
}
