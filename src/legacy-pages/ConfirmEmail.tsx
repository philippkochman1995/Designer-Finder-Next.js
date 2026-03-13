"use client";
import { useEffect, useState } from 'react';
import { useNavigate } from '@/integrations/router/compat';
import { supabase } from '@/integrations/supabase/client';
import { Check, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

type VerificationState = 'loading' | 'success' | 'error';

export default function ConfirmEmail() {
  const [state, setState] = useState<VerificationState>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleEmailConfirmation = async () => {
      try {
        // Get the hash fragment from URL (Supabase uses hash for tokens)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const type = hashParams.get('type');

        // Also check query params as fallback
        const queryParams = new URLSearchParams(window.location.search);
        const tokenHash = queryParams.get('token_hash');
        const queryType = queryParams.get('type');

        if (accessToken && refreshToken) {
          // Token-based confirmation (from email link with tokens)
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            throw error;
          }

          setState('success');
        } else if (tokenHash && queryType === 'email') {
          // OTP-based confirmation
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: 'email',
          });

          if (error) {
            throw error;
          }

          setState('success');
        } else if (type === 'signup' || type === 'email_change') {
          // Already confirmed via Supabase's built-in flow
          setState('success');
        } else {
          // No valid tokens found - might be a direct visit
          // Check if user is already authenticated
          const { data: { session } } = await supabase.auth.getSession();
          
          if (session) {
            setState('success');
          } else {
            throw new Error('Kein gültiger Bestätigungslink gefunden.');
          }
        }
      } catch (error) {
        console.error('Email confirmation error:', error);
        setState('error');
        setErrorMessage(
          error instanceof Error 
            ? error.message 
            : 'Die E-Mail-Bestätigung ist fehlgeschlagen.'
        );
      }
    };

    handleEmailConfirmation();
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          {state === 'loading' && (
            <>
              <CardHeader className="space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
                <CardTitle className="text-2xl font-bold">E-Mail wird bestätigt...</CardTitle>
                <CardDescription className="text-base">
                  Bitte warte einen Moment.
                </CardDescription>
              </CardHeader>
            </>
          )}

          {state === 'success' && (
            <>
              <CardHeader className="space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                  <Check className="h-8 w-8 text-green-600" />
                </div>
                <CardTitle className="text-2xl font-bold">E-Mail bestätigt!</CardTitle>
                <CardDescription className="text-base">
                  Dein Konto wurde erfolgreich aktiviert. Du kannst dich jetzt anmelden.
                </CardDescription>
              </CardHeader>
              <CardFooter className="flex flex-col gap-4">
                <Button 
                  className="w-full"
                  onClick={() => navigate('/login')}
                >
                  Zur Anmeldung
                </Button>
              </CardFooter>
            </>
          )}

          {state === 'error' && (
            <>
              <CardHeader className="space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                  <XCircle className="h-8 w-8 text-destructive" />
                </div>
                <CardTitle className="text-2xl font-bold">Bestätigung fehlgeschlagen</CardTitle>
                <CardDescription className="text-base">
                  {errorMessage || 'Der Bestätigungslink ist ungültig oder abgelaufen.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Bitte registriere dich erneut, um einen neuen Bestätigungslink zu erhalten.
                </p>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button 
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate('/registrieren')}
                >
                  Zur Registrierung
                </Button>
              </CardFooter>
            </>
          )}
        </Card>
      </main>
      <Footer />
    </div>
  );
}
