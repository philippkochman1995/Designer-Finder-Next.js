"use client";
import { useEffect } from 'react';
import { useSearchParams } from '@/integrations/router/compat';
import { SEO } from '@/components/SEO';
import { PricingTable } from '@/components/dashboard/PricingTable';

import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/use-toast';
import { getTierConfig } from '@/lib/membership';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function MembershipManager() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { tier, refetch, cancelAtPeriodEnd, subscriptionEnd } = useSubscription();
  const { toast } = useToast();
  const tierConfig = getTierConfig(tier);

  // Handle success/cancel from Stripe Checkout
  useEffect(() => {
    const success = searchParams.get('success');
    const canceled = searchParams.get('canceled');

    if (success === 'true') {
      toast({
        title: 'Zahlung erfolgreich!',
        description: 'Dein Abonnement wurde aktiviert. Vielen Dank!',
      });
      refetch();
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

        {cancelAtPeriodEnd && subscriptionEnd && (
          <Alert className="border-amber-500 bg-amber-50 dark:bg-amber-950/20">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertTitle>Kündigung vorgemerkt</AlertTitle>
            <AlertDescription>
              Dein <strong>{tierConfig.displayName}</strong>-Plan ist noch bis zum{' '}
              <strong>{formatDate(subscriptionEnd)}</strong> aktiv.
              Danach wirst du automatisch auf das kostenlose Free-Abo zurückgestuft.
            </AlertDescription>
          </Alert>
        )}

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

        <div>
          <h2 className="mb-4 text-lg font-semibold">Alle Pläne im Vergleich</h2>
          <PricingTable currentTier={tier} />
        </div>

        <div className="rounded-lg border bg-muted/50 p-4">
          <h3 className="mb-2 font-medium">Hast du Fragen?</h3>
          <p className="text-sm text-muted-foreground">
            Kontaktiere uns unter{' '}
            <a
              href="mailto:support@designer-finder.com"
              className="text-primary hover:underline"
            >
              support@designer-finder.com
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
