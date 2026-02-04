import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { SEO } from '@/components/SEO';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const registerSchema = z.object({
  displayName: z.string()
    .trim()
    .min(2, 'Der Name muss mindestens 2 Zeichen haben')
    .max(100, 'Der Name ist zu lang'),
  email: z.string()
    .trim()
    .email('Bitte gib eine gültige E-Mail-Adresse ein')
    .max(255, 'E-Mail ist zu lang'),
  password: z.string()
    .min(8, 'Das Passwort muss mindestens 8 Zeichen haben')
    .regex(/[a-z]/, 'Mindestens ein Kleinbuchstabe erforderlich')
    .regex(/[A-Z]/, 'Mindestens ein Großbuchstabe erforderlich')
    .regex(/[0-9]/, 'Mindestens eine Zahl erforderlich')
    .regex(/[^a-zA-Z0-9]/, 'Mindestens ein Sonderzeichen erforderlich'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

interface PasswordRequirement {
  label: string;
  test: (password: string) => boolean;
}

const passwordRequirements: PasswordRequirement[] = [
  { label: 'Min. 8 Zeichen', test: (pw) => pw.length >= 8 },
  { label: 'Min. 1 Großbuchstabe', test: (pw) => /[A-Z]/.test(pw) },
  { label: 'Min. 1 Kleinbuchstabe', test: (pw) => /[a-z]/.test(pw) },
  { label: 'Min. 1 Zahl', test: (pw) => /[0-9]/.test(pw) },
  { label: 'Min. 1 Sonderzeichen', test: (pw) => /[^a-zA-Z0-9]/.test(pw) },
];

export default function Register() {
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const password = watch('password') || '';

  const requirementStatus = useMemo(() => {
    return passwordRequirements.map((req) => ({
      ...req,
      met: req.test(password),
    }));
  }, [password]);

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);

    try {
      // 1. Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/confirm-email`,
          data: {
            full_name: data.displayName,
          },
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

      // 3. Update profile with display name
      await supabase
        .from('profiles')
        .update({ full_name: data.displayName })
        .eq('id', authData.user.id);

      // 4. Send confirmation email via Edge Function
      const { error: emailError } = await supabase.functions.invoke('send-confirmation-email', {
        body: {
          email: data.email,
          name: data.displayName,
          confirmationUrl: `${window.location.origin}/confirm-email`,
        },
      });

      if (emailError) {
        console.error('Error sending confirmation email:', emailError);
        // Continue anyway - user can request new email later
      }

      // Show confirmation screen
      setShowConfirmation(true);
    } catch (error) {
      console.error('Registration error:', error);
      alert('Ein unerwarteter Fehler ist aufgetreten.');
    } finally {
      setIsLoading(false);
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
        description="Registriere dich als Designer bei DesignerFinder und werde von Kunden gefunden."
      />
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold">Als Designer registrieren</CardTitle>
            <CardDescription>
              Erstelle dein Profil und werde von Kunden gefunden
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">Name</Label>
                <Input
                  id="displayName"
                  placeholder="Max Mustermann"
                  {...register('displayName')}
                  disabled={isLoading}
                />
                <p className="text-sm text-muted-foreground">
                  Dies ist dein angezeigter Name
                </p>
                {errors.displayName && (
                  <p className="text-sm text-destructive">{errors.displayName.message}</p>
                )}
              </div>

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
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                  disabled={isLoading}
                />
                
                {/* Password requirements checklist */}
                <div className="mt-3 space-y-1.5">
                  {requirementStatus.map((req, index) => (
                    <div 
                      key={index}
                      className={`flex items-center gap-2 text-sm transition-colors ${
                        req.met ? 'text-green-600' : 'text-muted-foreground'
                      }`}
                    >
                      <div className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                        req.met 
                          ? 'border-green-600 bg-green-600' 
                          : 'border-muted-foreground/40'
                      }`}>
                        {req.met && <Check className="h-3 w-3 text-white" />}
                      </div>
                      <span>{req.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Konto erstellen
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
