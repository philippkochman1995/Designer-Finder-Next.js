import ResetPasswordPage from "@/legacy-pages/ResetPassword";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Passwort zurücksetzen",
  description: "Setze dein Passwort zurück.",
  path: "/passwort-zuruecksetzen",
  noindex: true,
});

export default function ResetPasswordRoute() {
  return <ResetPasswordPage />;
}

