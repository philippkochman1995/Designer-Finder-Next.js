import ForgotPasswordPage from "@/legacy-pages/ForgotPassword";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Passwort vergessen",
  description: "Fordere einen Passwort-Reset für deinen Account an.",
  path: "/passwort-vergessen",
  noindex: true,
});

export default function ForgotPasswordRoute() {
  return <ForgotPasswordPage />;
}

