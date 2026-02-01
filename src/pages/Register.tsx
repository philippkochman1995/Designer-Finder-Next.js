import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PROFESSIONS } from '@/lib/constants';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Der Name muss mindestens 2 Zeichen haben').max(100, 'Der Name ist zu lang'),
  email: z.string().trim().email('Bitte gib eine gültige E-Mail-Adresse ein').max(255, 'E-Mail ist zu lang'),
  password: z.string().min(6, 'Das Passwort muss mindestens 6 Zeichen haben'),
  confirmPassword: z.string(),
  profession: z.string().min(1, 'Bitte wähle deinen Beruf'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Die Passwörter stimmen nicht überein',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function Register() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const profession = watch('profession');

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
            full_name: data.fullName,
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
      // This handles both role assignment and designer profile creation
      const { error: registerError } = await supabase.rpc('register_as_designer', {
        _profession: data.profession as Database['public']['Enums']['profession_type'],
      });

      if (registerError) {
        console.error('Error registering as designer:', registerError);
        toast({
          title: 'Registrierung unvollständig',
          description: 'Dein Konto wurde erstellt, aber das Designer-Profil konnte nicht angelegt werden. Bitte kontaktiere den Support.',
          variant: 'destructive',
        });
        return;
      }

      // 3. Update profile with full name
      await supabase
        .from('profiles')
        .update({ full_name: data.fullName })
        .eq('id', authData.user.id);

      toast({
        title: 'Willkommen bei DesignerFinder!',
        description: 'Dein Konto wurde erstellt. Richte jetzt dein Profil ein.',
      });

      navigate('/dashboard', { replace: true });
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
                <Label htmlFor="fullName">Vollständiger Name</Label>
                <Input
                  id="fullName"
                  placeholder="Max Mustermann"
                  {...register('fullName')}
                  disabled={isLoading}
                />
                {errors.fullName && (
                  <p className="text-sm text-destructive">{errors.fullName.message}</p>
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
                <Label htmlFor="profession">Beruf</Label>
                <Select
                  value={profession}
                  onValueChange={(value) => setValue('profession', value)}
                  disabled={isLoading}
                >
                  <SelectTrigger id="profession">
                    <SelectValue placeholder="Wähle deinen Beruf" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROFESSIONS.map((prof) => (
                      <SelectItem key={prof.id} value={prof.id}>
                        {prof.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.profession && (
                  <p className="text-sm text-destructive">{errors.profession.message}</p>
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
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Passwort bestätigen</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  {...register('confirmPassword')}
                  disabled={isLoading}
                />
                {errors.confirmPassword && (
                  <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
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
