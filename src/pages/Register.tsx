import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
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

export default function Register() {
  const [isLoading, setIsLoading] = useState(false);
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
          emailRedirectTo: window.location.origin,
          data: {
            full_name: data.displayName,
          },
        },
      });

      if (authError) {
        if (authError.message.includes('already registered')) {
          toast({
            title: 'E-Mail bereits registriert',
            description: 'Diese E-Mail-Adresse ist bereits vergeben.',
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Registrierung fehlgeschlagen',
            description: authError.message,
            variant: 'destructive',
          });
        }
        return;
      }

      if (!authData.user) {
        toast({
          title: 'Fehler',
          description: 'Benutzer konnte nicht erstellt werden.',
          variant: 'destructive',
        });
        return;
      }

      // 2. Register as designer using secure server-side function
      const { error: registerError } = await supabase.rpc('register_as_designer');

      if (registerError) {
        console.error('Error registering as designer:', registerError);
        toast({
          title: 'Registrierung unvollständig',
          description: 'Dein Konto wurde erstellt, aber das Designer-Profil konnte nicht angelegt werden. Bitte kontaktiere den Support.',
          variant: 'destructive',
        });
        return;
      }

      // 3. Update profile with display name
      await supabase
        .from('profiles')
        .update({ full_name: data.displayName })
        .eq('id', authData.user.id);

      toast({
        title: 'Fast geschafft!',
        description: 'Bitte bestätige deine E-Mail-Adresse, um fortzufahren.',
      });

      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: 'Fehler',
        description: 'Ein unerwarteter Fehler ist aufgetreten.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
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
                <p className="text-sm text-muted-foreground">
                  Min. 8 Zeichen, Groß-/Kleinbuchstaben, Zahl und Sonderzeichen
                </p>
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password.message}</p>
                )}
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
