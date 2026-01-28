import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { PortfolioGallery } from '@/components/profile/PortfolioGallery';
import { ProfileBio } from '@/components/profile/ProfileBio';
import { ProfileSidebar } from '@/components/profile/ProfileSidebar';
import { ContactForm } from '@/components/profile/ContactForm';
import { SimilarProfiles } from '@/components/profile/SimilarProfiles';
import { useDesignerProfile } from '@/hooks/useDesignerProfile';

export default function DesignerProfile() {
  const { id } = useParams<{ id: string }>();
  const { data: designer, isLoading, isError } = useDesignerProfile(id);

  const handleToggleFavorite = () => {
    // TODO: Implement favorites with authentication
    console.log('Toggle favorite:', id);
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
              <AlertDescription>
                Fehler beim Laden des Profils. Bitte versuche es erneut.
              </AlertDescription>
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
              <p className="text-lg text-muted-foreground">
                Designer:in nicht gefunden.
              </p>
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
      <Header />
      
      <main className="flex-1">
        <div className="container py-8">
          {/* Two Column Layout */}
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left Column (2/3) */}
            <div className="lg:col-span-2 space-y-8">
              <ProfileHeader designer={designer} />
              <PortfolioGallery 
                images={designer.portfolioImages} 
                designerName={designer.name} 
              />
              <ProfileBio designer={designer} />
            </div>

            {/* Right Column (1/3) */}
            <div className="space-y-6">
              <ProfileSidebar 
                designer={designer} 
                onToggleFavorite={handleToggleFavorite}
              />
              <ContactForm 
                designerId={designer.id} 
                designerName={designer.name} 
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
