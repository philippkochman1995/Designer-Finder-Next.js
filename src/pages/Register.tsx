import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { SEO } from '@/components/SEO';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

const registerSchema = z.object({
  email: z.string()
    .trim()
    .email('Bitte gib eine gültige E-Mail-Adresse ein')
    .max(255, 'E-Mail ist zu lang'),
  password: z.string()
    .min(8, 'Passwort: min. 8 Zeichen, 1 Groß-/Kleinbuchstabe, 1 Zahl, 1 Sonderzeichen')
    .regex(/[a-z]/, 'Passwort: min. 8 Zeichen, 1 Groß-/Kleinbuchstabe, 1 Zahl, 1 Sonderzeichen')
    .regex(/[A-Z]/, 'Passwort: min. 8 Zeichen, 1 Groß-/Kleinbuchstabe, 1 Zahl, 1 Sonderzeichen')
    .regex(/[0-9]/, 'Passwort: min. 8 Zeichen, 1 Groß-/Kleinbuchstabe, 1 Zahl, 1 Sonderzeichen')
    .regex(/[^a-zA-Z0-9]/, 'Passwort: min. 8 Zeichen, 1 Groß-/Kleinbuchstabe, 1 Zahl, 1 Sonderzeichen'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function Register() {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);

    try {
      // 1. Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/confirm-email`,
        },
      });

      if (authError) {
        if (authError.message.includes('already registered')) {
          alert('Diese E-Mail-Adresse ist bereits vergeben.');
        } else {
          alert(authError.message);
        }
        return;
      }

      if (!authData.user) {
        alert('Benutzer konnte nicht erstellt werden.');
        return;
      }

      // 2. Register as designer using secure server-side function
      const { error: registerError } = await supabase.rpc('register_as_designer');

      if (registerError) {
        console.error('Error registering as designer:', registerError);
      }

      // 3. Send confirmation email via Edge Function (BEFORE signOut, so auth token is still valid)
      try {
        const { error: emailError } = await supabase.functions.invoke('send-confirmation-email', {
          body: {
            email: data.email,
            name: data.email.split('@')[0],
            confirmationUrl: `${window.location.origin}/confirm-email`,
          },
        });

        if (emailError) {
          console.error('Error sending confirmation email:', emailError);
        }
      } catch (emailErr) {
        console.error('Failed to send confirmation email:', emailErr);
      }

      // 4. Sign out AFTER sending email so unconfirmed user has no active session
      await supabase.auth.signOut();

      // Show confirmation screen
      setShowConfirmation(true);
    } catch (error) {
      console.error('Registration error:', error);
      alert('Ein unerwarteter Fehler ist aufgetreten.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      const { error } = await lovable.auth.signInWithOAuth('google', {
        redirect_uri: window.location.origin,
      });
      
      if (error) {
        toast({
          title: 'Google-Registrierung fehlgeschlagen',
          description: error.message,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Fehler',
        description: 'Ein unerwarteter Fehler ist aufgetreten.',
        variant: 'destructive',
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // Email confirmation screen
  if (showConfirmation) {
    return (
      <div className="flex min-h-screen flex-col">
        <SEO 
          title="Registrierung abgeschlossen"
          description="Bestätige deine E-Mail-Adresse, um dich bei DesignerFinder anzumelden."
          noIndex
        />
        <Header />
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <Card className="w-full max-w-md text-center">
            <CardHeader className="space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Check className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold">Fast geschafft!</CardTitle>
              <CardDescription className="text-base">
                Wir haben dir eine E-Mail gesendet. Bitte bestätige deine E-Mail-Adresse, um fortzufahren.
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex flex-col gap-4">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => navigate('/login')}
              >
                Zur Anmeldung
              </Button>
            </CardFooter>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SEO 
        title="Registrieren"
        description="Registriere dich als Designer:in bei DesignerFinder und werde von Kunden gefunden."
      />
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold">Als Designer:in registrieren</CardTitle>
            <CardDescription>
              Erstelle dein Profil und werde von Kunden gefunden
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-Mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="deine@email.de"
                  {...register('email')}
                  disabled={isLoading}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Passwort</Label>
                <PasswordInput
                  id="password"
                  placeholder="••••••••"
                  {...register('password')}
                  disabled={isLoading}
                />
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password.message}</p>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" disabled={isLoading || isGoogleLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Konto erstellen
              </Button>
              
              <div className="relative w-full">
                <Separator />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
                  oder
                </span>
              </div>
              
              <Button 
                type="button" 
                variant="outline" 
                className="w-full" 
                onClick={handleGoogleSignIn}
                disabled={isLoading || isGoogleLoading}
              >
                {isGoogleLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                Mit Google registrieren
              </Button>
              
              <p className="text-center text-sm text-muted-foreground">
                Bereits ein Konto?{' '}
                <Link to="/login" className="font-medium text-primary hover:underline">
                  Anmelden
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
