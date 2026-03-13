import type { Metadata } from "next";

export const SITE_NAME = "DesignerFinder";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://designer-finder.com";
export const DEFAULT_DESCRIPTION =
  "Finde verifizierte Designer:innen für Grafikdesign, Webdesign, Fotografie und mehr. Die Plattform für Kreativprojekte in Österreich.";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/placeholder.svg`;

type BuildMetadataInput = {
  title: string;
  description?: string;
  path?: string;
  noindex?: boolean;
};

export function buildMetadata({ title, description, path, noindex }: BuildMetadataInput): Metadata {
  const fullTitle = title === SITE_NAME ? `${title} - Designer finden in Österreich` : `${title} - ${SITE_NAME}`;
  const canonical = path ? `${SITE_URL}${path}` : SITE_URL;
  const resolvedDescription = description || DEFAULT_DESCRIPTION;

  return {
    title: fullTitle,
    description: resolvedDescription,
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: fullTitle,
      description: resolvedDescription,
      url: canonical,
      images: [{ url: DEFAULT_OG_IMAGE }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: resolvedDescription,
      images: [DEFAULT_OG_IMAGE],
    },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
  };
}
