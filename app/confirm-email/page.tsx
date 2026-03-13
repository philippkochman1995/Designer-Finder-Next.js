import ConfirmEmailPage from "@/legacy-pages/ConfirmEmail";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "E-Mail bestätigen",
  description: "Bestätige deine E-Mail-Adresse.",
  path: "/confirm-email",
  noindex: true,
});

export default function ConfirmEmailRoute() {
  return <ConfirmEmailPage />;
}

