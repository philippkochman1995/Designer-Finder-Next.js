import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { PricingTable } from '@/components/dashboard/PricingTable';
import { MembershipCard } from '@/components/dashboard/MembershipCard';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, XCircle } from 'lucide-react';

export default function MembershipManager() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { tier, refetch } = useSubscription();
  const { toast } = useToast();

  // Handle success/cancel from Stripe Checkout
  useEffect(() => {
    const success = searchParams.get('success');
    const canceled = searchParams.get('canceled');

    if (success === 'true') {
      toast({
        title: 'Zahlung erfolgreich!',
        description: 'Dein Abonnement wurde aktiviert. Vielen Dank!',
      });
      // Refresh subscription status
      refetch();
      // Clear URL params
      setSearchParams({});
    } else if (canceled === 'true') {
      toast({
        title: 'Zahlung abgebrochen',
        description: 'Der Zahlungsvorgang wurde abgebrochen.',
        variant: 'destructive',
      });
      setSearchParams({});
    }
  }, [searchParams, setSearchParams, toast, refetch]);

  const success = searchParams.get('success') === 'true';
  const canceled = searchParams.get('canceled') === 'true';

  return (
    <>
      <SEO title="Mitgliedschaft | Dashboard" noIndex />
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Mitgliedschaft</h1>
          <p className="text-muted-foreground">
            Wähle den passenden Plan für dein Designer-Profil
          </p>
        </div>

        {success && (
          <Alert className="border-primary bg-primary/10">
            <CheckCircle className="h-4 w-4 text-primary" />
            <AlertTitle>Zahlung erfolgreich!</AlertTitle>
            <AlertDescription>
              Dein Abonnement wurde aktiviert. Genieße alle Vorteile deines neuen Plans.
            </AlertDescription>
          </Alert>
        )}

        {canceled && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertTitle>Zahlung abgebrochen</AlertTitle>
            <AlertDescription>
              Der Zahlungsvorgang wurde abgebrochen. Du kannst es jederzeit erneut versuchen.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div>
            <h2 className="mb-4 text-lg font-semibold">Alle Pläne im Vergleich</h2>
            <PricingTable currentTier={tier} />
          </div>

          <aside className="space-y-6">
            <MembershipCard />

            <div className="rounded-lg border bg-muted/50 p-4">
              <h3 className="mb-2 font-medium">Hast du Fragen?</h3>
              <p className="text-sm text-muted-foreground">
                Kontaktiere uns unter{' '}
                <a
                  href="mailto:support@designerfinder.at"
                  className="text-primary hover:underline"
                >
                  support@designerfinder.at
                </a>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
