import RegisterPage from "@/legacy-pages/Register";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Registrieren",
  description: "Registriere dich als Designer:in auf DesignerFinder.",
  path: "/registrieren",
  noindex: true,
});

export default function RegisterRoute() {
  return <RegisterPage />;
}

