import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

interface SEOProps {
  title: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  noIndex?: boolean;
  jsonLd?: object;
}

const DEFAULT_DESCRIPTION = 'Finde verifizierte Designer:innen für Grafikdesign, Webdesign, Fotografie und mehr. Die Plattform für Kreativprojekte in Österreich.';
const DEFAULT_OG_IMAGE = '/og-image.png'; // Placeholder - can be updated later
const SITE_NAME = 'DesignerFinder';
const BASE_URL = 'https://designerfinder.at'; // Update with actual domain

export function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  canonicalUrl,
  ogImage = DEFAULT_OG_IMAGE,
  noIndex = false,
  jsonLd,
}: SEOProps) {
  const location = useLocation();
  
  // Generate canonical URL from current path if not provided
  const canonical = canonicalUrl || `${BASE_URL}${location.pathname}`;
  
  // Full title with site name
  const fullTitle = title === SITE_NAME 
    ? `${title} - Designer finden in Österreich`
    : `${title} - ${SITE_NAME}`;

  // Ensure og:image is absolute URL
  const absoluteOgImage = ogImage.startsWith('http') 
    ? ogImage 
    : `${BASE_URL}${ogImage}`;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      
      {/* Robots */}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      
      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={absoluteOgImage} />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={absoluteOgImage} />
      
      {/* JSON-LD Structured Data */}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
}
