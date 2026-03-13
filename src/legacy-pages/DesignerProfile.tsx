"use client";
import { useMemo } from "react";
import { useParams, Link } from "@/integrations/router/compat";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SEO } from "@/components/SEO";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { PortfolioGallery } from "@/components/profile/PortfolioGallery";
import { ProfileBio } from "@/components/profile/ProfileBio";
import { ProfileSidebar } from "@/components/profile/ProfileSidebar";
import { ContactForm } from "@/components/profile/ContactForm";
import { SimilarProfiles } from "@/components/profile/SimilarProfiles";
import { useDesignerProfile } from "@/hooks/useDesignerProfile";
import { PROFESSIONS } from "@/lib/constants";

export default function DesignerProfile() {
  const { slug } = useParams<{ slug: string }>();
  const { data: designer, isLoading, isError } = useDesignerProfile(slug);

  // Generate profession label for SEO
  const professionLabel = useMemo(() => {
    if (!designer?.profession) return 'Designer:in';
    const profession = PROFESSIONS.find((p) => p.id === designer.profession);
    return profession?.label || 'Designer:in';
  }, [designer?.profession]);

  // Generate JSON-LD structured data
  const jsonLd = useMemo(() => {
    if (!designer) return undefined;
    
    return {
      "@context": "https://schema.org",
      "@type": "Person",
      "name": designer.name,
      "jobTitle": professionLabel,
      "description": designer.tagline || designer.bio,
      "image": designer.avatarUrl,
      "url": `https://designer-finder.com/profil/${designer.slug || designer.id}`,
      ...(designer.city || designer.bundesland ? {
        "address": {
          "@type": "PostalAddress",
          ...(designer.city && { "addressLocality": designer.city }),
          ...(designer.bundesland && { "addressRegion": designer.bundesland }),
          "addressCountry": "AT"
        }
      } : {}),
      ...(designer.website && { "sameAs": [designer.website] })
    };
  }, [designer, professionLabel]);

  const handleToggleFavorite = () => {
    // TODO: Implement favorites with authentication
    console.log("Toggle favorite:", slug);
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <div className="container py-8">
            <Skeleton className="mb-4 h-4 w-48" />
            <Skeleton className="mb-6 h-10 w-64" />
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                <Skeleton className="h-48 rounded-xl" />
              </div>
              <div>
                <Skeleton className="h-96 rounded-xl" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <div className="container py-8">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Fehler beim Laden des Profils. Bitte versuche es erneut.</AlertDescription>
            </Alert>
            <Button variant="outline" className="mt-4" asChild>
              <Link to="/designer">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Zurück zur Übersicht
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Not Found State
  if (!designer) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <div className="container py-8">
            <div className="rounded-xl border bg-card p-12 text-center">
              <p className="text-lg text-muted-foreground">Designer:in nicht gefunden.</p>
              <Button variant="outline" className="mt-4" asChild>
                <Link to="/designer">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Zurück zur Übersicht
                </Link>
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SEO 
        title={`${designer.name} - ${professionLabel}`}
        description={designer.tagline || `${designer.name} ist Designer:in für ${professionLabel} in ${designer.city || 'Österreich'}.`}
        ogImage={designer.portfolioImages?.[0]?.url || designer.avatarUrl || undefined}
        jsonLd={jsonLd}
      />
      <Header />

      <main className="flex-1 overflow-x-hidden">
        <div className="container py-8 overflow-x-hidden">
          {/* Two Column Layout */}
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left Column (2/3) */}
            <div className="lg:col-span-2 space-y-8 min-w-0">
              <ProfileHeader designer={designer} />
              <PortfolioGallery images={designer.portfolioImages} designerName={designer.name} />
              <ProfileBio designer={designer} />
            </div>

            {/* Right Column (1/3) */}
            <div className="space-y-6">
              <ContactForm
                designerId={designer.id}
                designerName={designer.name}
                designerAvatarUrl={designer.avatarUrl}
              />
            </div>
          </div>

          {/* Similar Profiles */}
          <SimilarProfiles currentDesigner={designer} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
