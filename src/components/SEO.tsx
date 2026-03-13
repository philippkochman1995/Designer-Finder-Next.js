interface SEOProps {
  title: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  noIndex?: boolean;
  jsonLd?: object;
}

// Legacy compatibility component.
// Next.js metadata is now defined per route in the app router.
export function SEO(_props: SEOProps) {
  return null;
}
