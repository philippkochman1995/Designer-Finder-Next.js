import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Save, Award, BadgeCheck, GraduationCap, Eye, EyeOff, Briefcase, Trophy } from 'lucide-react';
import { canShowAwards } from '@/lib/membership';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { AvatarUpload } from '@/components/dashboard/AvatarUpload';
import { VerificationUploadCard } from '@/components/dashboard/VerificationUploadCard';
import { AnalyticsWidget } from '@/components/dashboard/AnalyticsWidget';
import { ProfileCompleteness } from '@/components/dashboard/ProfileCompleteness';
import { useVerificationRequests } from '@/hooks/useVerificationRequests';
import { PROFESSIONS, BUDGET_LEVELS, MARKETS, BUNDESLAENDER_AT, BUNDESLAENDER_DE } from '@/lib/constants';
import type { Database } from '@/integrations/supabase/types';
import { cn } from '@/lib/utils';

type DesignerProfile = Database['public']['Tables']['designer_profiles']['Row'];

const profileSchema = z.object({
  full_name: z.string().trim().min(2, 'Name muss mindestens 2 Zeichen haben').max(100),
  tagline: z.string().max(50, 'Tagline darf maximal 50 Zeichen haben (inkl. Leerzeichen)').optional().nullable(),
  bio: z.string().max(2000, 'Bio darf maximal 2000 Zeichen haben').optional().nullable(),
  profession: z.string().min(1, 'Beruf ist erforderlich'),
  budget_level: z.enum(['€', '€€', '€€€']),
  website: z.string().url('Bitte gib eine gültige URL ein').optional().nullable().or(z.literal('')),
  street: z.string().max(100).optional().nullable(),
  postal_code: z.string().max(10).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  bundesland: z.string().optional().nullable(),
  market: z.enum(['AT', 'DE']),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfileEditor() {
  const { user, profile, designerProfile, refreshProfile } = useAuth();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [fullDesignerProfile, setFullDesignerProfile] = useState<DesignerProfile | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [websiteDomainError, setWebsiteDomainError] = useState<string | null>(null);
  const [isCheckingDomain, setIsCheckingDomain] = useState(false);
  const { toast } = useToast();
  
  const { 
    getRequestByType, 
    createRequest, 
    deleteRequest, 
    isCreating,
    isDeleting,
  } = useVerificationRequests();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      budget_level: '€€',
      market: 'AT',
    },
  });

  // Check website domain uniqueness
  const checkWebsiteDomain = async (website: string) => {
    if (!website || !fullDesignerProfile?.id) {
      setWebsiteDomainError(null);
      return true;
    }

    setIsCheckingDomain(true);
    try {
      const { data, error } = await supabase.rpc('check_website_domain_unique', {
        p_website: website,
        p_current_designer_id: fullDesignerProfile.id,
      });

      if (error) {
        console.error('Error checking domain:', error);
        setWebsiteDomainError(null);
        return true; // Allow save on error
      }

      if (data === false) {
        setWebsiteDomainError('Diese Website-Domain wird bereits verwendet. Bitte kontaktiere den Support.');
        return false;
      }

      setWebsiteDomainError(null);
      return true;
    } catch (err) {
      console.error('Error checking domain:', err);
      setWebsiteDomainError(null);
      return true;
    } finally {
      setIsCheckingDomain(false);
    }
  };

  const market = watch('market');
  const bundeslaender = market === 'AT' ? BUNDESLAENDER_AT : BUNDESLAENDER_DE;

  // Fetch full designer profile
  useEffect(() => {
    const fetchFullProfile = async () => {
      if (!user?.id) return;

      try {
        const { data, error } = await supabase
          .from('designer_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setFullDesignerProfile(data);
          setAvatarUrl(profile?.avatar_url || null);
          // Reset form with fetched data (is_visible is now auto-calculated)
          reset({
            full_name: profile?.full_name || '',
            tagline: data.tagline || '',
            bio: data.bio || '',
            profession: data.profession,
            budget_level: data.budget_level,
            website: data.website || '',
            street: data.street || '',
            postal_code: data.postal_code || '',
            city: data.city || '',
            bundesland: data.bundesland || '',
            market: data.market,
          });
        }
      } catch (error) {
        console.error('Error fetching designer profile:', error);
        toast({
          title: 'Fehler',
          description: 'Profil konnte nicht geladen werden.',
          variant: 'destructive',
        });
      } finally {
        setIsFetching(false);
      }
    };

    fetchFullProfile();
  }, [user?.id, profile?.full_name, reset, toast]);

  const onSubmit = async (data: ProfileFormData) => {
    if (!user?.id || !fullDesignerProfile?.id) return;

    // Check domain uniqueness before saving
    const isDomainUnique = await checkWebsiteDomain(data.website || '');
    if (!isDomainUnique) {
      return;
    }

    setIsLoading(true);

    try {
      // Update profiles table (name)
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ full_name: data.full_name })
        .eq('id', user.id);

      if (profileError) throw profileError;

      // Update designer_profiles table (is_visible is auto-calculated by trigger)
      const { error: designerError } = await supabase
        .from('designer_profiles')
        .update({
          tagline: data.tagline || null,
          bio: data.bio || null,
          profession: data.profession as any,
          budget_level: data.budget_level,
          website: data.website || null,
          street: data.street || null,
          postal_code: data.postal_code || null,
          city: data.city || null,
          bundesland: data.bundesland || null,
          market: data.market,
        })
        .eq('id', fullDesignerProfile.id);

      if (designerError) throw designerError;

      // Refresh auth context and profile completeness
      await refreshProfile();
      queryClient.invalidateQueries({ queryKey: ['profile-completeness'] });

      toast({
        title: 'Profil gespeichert',
        description: 'Deine Änderungen wurden erfolgreich gespeichert.',
      });

      // Reset form to mark it as not dirty
      reset(data);
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: 'Fehler beim Speichern',
        description: 'Deine Änderungen konnten nicht gespeichert werden.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!fullDesignerProfile) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">Kein Designer-Profil gefunden.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Completeness & Analytics */}
      <ProfileCompleteness />
      <AnalyticsWidget />

      <div>
        <h1 className="text-2xl font-bold">Profil bearbeiten</h1>
        <p className="text-muted-foreground">
          Aktualisiere deine Informationen, um von Kunden gefunden zu werden.
        </p>
      </div>

      {/* Status Badges */}
      <div className="flex flex-wrap gap-2">
        {fullDesignerProfile.is_verified && (
          <Badge variant="secondary" className="gap-1">
            <BadgeCheck className="h-3 w-3" />
            Verifiziert
          </Badge>
        )}
        {fullDesignerProfile.is_award_winner && (
          <Badge variant="secondary" className="gap-1">
            <Award className="h-3 w-3" />
            Preisträger
          </Badge>
        )}
        {fullDesignerProfile.is_student && (
          <Badge variant="outline" className="gap-1">
            <GraduationCap className="h-3 w-3" />
            Student
          </Badge>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Avatar Upload */}
        <Card>
          <CardHeader>
            <CardTitle>Profilbild</CardTitle>
            <CardDescription>Dein Bild für Kunden und auf deinem Profil</CardDescription>
          </CardHeader>
          <CardContent>
            <AvatarUpload
              userId={user!.id}
              currentAvatarUrl={avatarUrl}
              userName={profile?.full_name || null}
              onAvatarChange={(newUrl) => {
                setAvatarUrl(newUrl);
                refreshProfile();
              }}
              disabled={isLoading}
            />
          </CardContent>
        </Card>

        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Grundinformationen</CardTitle>
            <CardDescription>Dein Name und deine Berufsbezeichnung</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="full_name">Vollständiger Name *</Label>
                <Input
                  id="full_name"
                  {...register('full_name')}
                  disabled={isLoading}
                />
                {errors.full_name && (
                  <p className="text-sm text-destructive">{errors.full_name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profession">Beruf *</Label>
                <Select
                  value={watch('profession')}
                  onValueChange={(value) => setValue('profession', value, { shouldDirty: true })}
                  disabled={isLoading}
                >
                  <SelectTrigger id="profession">
                    <SelectValue placeholder="Wähle deinen Beruf" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROFESSIONS.map((prof) => (
                      <SelectItem key={prof.id} value={prof.id}>
                        {prof.icon} {prof.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.profession && (
                  <p className="text-sm text-destructive">{errors.profession.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tagline">Tagline</Label>
              <Input
                id="tagline"
                placeholder="Kreative Lösungen für Marken."
                maxLength={50}
                {...register('tagline')}
                disabled={isLoading}
              />
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Ein kurzer Slogan, der dich beschreibt
                </p>
                <p className={cn(
                  "text-xs",
                  (watch('tagline')?.length || 0) > 50 ? "text-destructive font-medium" : "text-muted-foreground"
                )}>
                  {watch('tagline')?.length || 0}/50
                </p>
              </div>
              {errors.tagline && (
                <p className="text-sm text-destructive">{errors.tagline.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Über mich</Label>
              <Textarea
                id="bio"
                rows={5}
                placeholder="Erzähle potenziellen Kunden mehr über dich..."
                {...register('bio')}
                disabled={isLoading}
              />
              {errors.bio && (
                <p className="text-sm text-destructive">{errors.bio.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget_level">Budget-Level</Label>
              <Select
                value={watch('budget_level')}
                onValueChange={(value: any) => setValue('budget_level', value, { shouldDirty: true })}
                disabled={isLoading}
              >
                <SelectTrigger id="budget_level">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BUDGET_LEVELS.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label} - {level.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://deine-website.de"
                {...register('website')}
                disabled={isLoading}
                onBlur={(e) => checkWebsiteDomain(e.target.value)}
                className={websiteDomainError ? 'border-destructive' : ''}
              />
              {errors.website && (
                <p className="text-sm text-destructive">{errors.website.message}</p>
              )}
              {websiteDomainError && !errors.website && (
                <p className="text-sm text-destructive">{websiteDomainError}</p>
              )}
              {isCheckingDomain && (
                <p className="text-sm text-muted-foreground">Prüfe Domain...</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card>
          <CardHeader>
            <CardTitle>Adresse</CardTitle>
            <CardDescription>Dein Standort für die geografische Suche</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="market">Land *</Label>
                <Select
                  value={watch('market')}
                  onValueChange={(value: any) => {
                    setValue('market', value, { shouldDirty: true });
                    setValue('bundesland', '', { shouldDirty: true });
                  }}
                  disabled={isLoading}
                >
                  <SelectTrigger id="market">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MARKETS.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.value === 'AT' ? '🇦🇹' : '🇩🇪'} {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bundesland">Bundesland</Label>
                <Select
                  value={watch('bundesland') || ''}
                  onValueChange={(value) => setValue('bundesland', value, { shouldDirty: true })}
                  disabled={isLoading}
                >
                  <SelectTrigger id="bundesland">
                    <SelectValue placeholder="Wähle ein Bundesland" />
                  </SelectTrigger>
                  <SelectContent>
                    {bundeslaender.map((bl) => (
                      <SelectItem key={bl} value={bl}>
                        {bl}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="street">Straße</Label>
              <Input
                id="street"
                placeholder="Musterstraße 123"
                {...register('street')}
                disabled={isLoading}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="postal_code">Postleitzahl</Label>
                <Input
                  id="postal_code"
                  placeholder="1010"
                  {...register('postal_code')}
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">Stadt</Label>
                <Input
                  id="city"
                  placeholder="Wien"
                  {...register('city')}
                  disabled={isLoading}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Visibility Status (read-only) */}
        <Card>
          <CardHeader>
            <CardTitle>Sichtbarkeit</CardTitle>
            <CardDescription>Der Status deines Profils</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
              {fullDesignerProfile.is_visible ? (
                <>
                  <Eye className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium text-primary">Profil ist sichtbar</p>
                    <p className="text-sm text-muted-foreground">
                      Kunden können dein Profil finden und kontaktieren.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <EyeOff className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Profil ist nicht sichtbar</p>
                    <p className="text-sm text-muted-foreground">
                      Vervollständige alle Pflichtfelder oben, um dein Profil sichtbar zu machen.
                    </p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Verifizierungen */}
        <Card>
          <CardHeader>
            <CardTitle>Verifizierungen</CardTitle>
            <CardDescription>
              Lass deine Angaben verifizieren, um das Vertrauen von Kund:innen zu gewinnen und häufiger gefunden zu werden.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <VerificationUploadCard
              type="experience"
              title="Berufserfahrung verifizieren"
              description="Zeige Kund:innen deine Berufserfahrung und werde häufiger gefunden, indem du diese von Designer Finder verifizieren lässt."
              uploadHint="Lade ein Dokument hoch, aus dem hervorgeht, seit wann du selbstständig bist (z.B. Gewerbeschein, Firmenbuchauszug, SVS-Bescheid)."
              icon={<Briefcase className="h-4 w-4" />}
              designerId={fullDesignerProfile.id}
              isVerified={fullDesignerProfile.experience_verified}
              currentStatus={getRequestByType('experience')?.status}
              adminNotes={getRequestByType('experience')?.adminNotes}
              verifiedYearsExperience={fullDesignerProfile.years_experience}
              onSubmit={async (documentPath) => {
                await createRequest({
                  designerId: fullDesignerProfile.id,
                  type: 'experience',
                  documentUrl: documentPath,
                });
                toast({
                  title: 'Anfrage eingereicht',
                  description: 'Dein Dokument wird geprüft. Du wirst benachrichtigt, sobald die Prüfung abgeschlossen ist.',
                });
              }}
              onDelete={async () => {
                const request = getRequestByType('experience');
                if (request) {
                  await deleteRequest(request.id);
                  toast({
                    title: 'Anfrage gelöscht',
                    description: 'Deine Verifizierungsanfrage wurde gelöscht.',
                  });
                }
              }}
              isSubmitting={isCreating}
              disabled={isLoading || isDeleting}
            />

            <VerificationUploadCard
              type="student"
              title="Student:in verifizieren"
              description="Zeige Kund:innen, dass du Student:in bist, und werde häufiger gefunden."
              uploadHint="Lade ein Dokument hoch, aus dem hervorgeht, dass du ein aktuell laufendes Studium in deiner Branche hast."
              icon={<GraduationCap className="h-4 w-4" />}
              designerId={fullDesignerProfile.id}
              isVerified={fullDesignerProfile.is_student}
              currentStatus={getRequestByType('student')?.status}
              adminNotes={getRequestByType('student')?.adminNotes}
              onSubmit={async (documentPath) => {
                await createRequest({
                  designerId: fullDesignerProfile.id,
                  type: 'student',
                  documentUrl: documentPath,
                });
                toast({
                  title: 'Anfrage eingereicht',
                  description: 'Dein Dokument wird geprüft. Du wirst benachrichtigt, sobald die Prüfung abgeschlossen ist.',
                });
              }}
              onDelete={async () => {
                const request = getRequestByType('student');
                if (request) {
                  await deleteRequest(request.id);
                  toast({
                    title: 'Anfrage gelöscht',
                    description: 'Deine Verifizierungsanfrage wurde gelöscht.',
                  });
                }
              }}
              isSubmitting={isCreating}
              disabled={isLoading || isDeleting}
            />

            <VerificationUploadCard
              type="award_winner"
              title="Preisträger:in verifizieren"
              description="Zeige Kund:innen, dass du Preisträger:in bist, und werde häufiger gefunden."
              uploadHint="Lade ein Dokument hoch, aus dem hervorgeht, dass du einen Preis in deiner Branche gewonnen hast."
              icon={<Trophy className="h-4 w-4" />}
              designerId={fullDesignerProfile.id}
              isVerified={fullDesignerProfile.is_award_winner}
              currentStatus={getRequestByType('award_winner')?.status}
              adminNotes={getRequestByType('award_winner')?.adminNotes}
              locked={!canShowAwards(fullDesignerProfile.membership_tier)}
              lockedMessage="Upgrade deinen Plan, um deine Awards auf deinem Profil anzuzeigen."
              onSubmit={async (documentPath) => {
                await createRequest({
                  designerId: fullDesignerProfile.id,
                  type: 'award_winner',
                  documentUrl: documentPath,
                });
                toast({
                  title: 'Anfrage eingereicht',
                  description: 'Dein Dokument wird geprüft. Du wirst benachrichtigt, sobald die Prüfung abgeschlossen ist.',
                });
              }}
              onDelete={async () => {
                const request = getRequestByType('award_winner');
                if (request) {
                  await deleteRequest(request.id);
                  toast({
                    title: 'Anfrage gelöscht',
                    description: 'Deine Verifizierungsanfrage wurde gelöscht.',
                  });
                }
              }}
              isSubmitting={isCreating}
              disabled={isLoading || isDeleting}
            />

            {/* Verifiziert-Status (Admin-gesteuert) */}
            {fullDesignerProfile.is_verified && (
              <div className="rounded-lg bg-primary/10 p-4">
                <div className="flex items-center gap-2">
                  <BadgeCheck className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium text-primary">Verifizierter Designer</p>
                    <p className="text-sm text-muted-foreground">
                      Dein Profil wurde vom Designer Finder Team verifiziert.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end">
          <Button type="submit" disabled={isLoading || !isDirty} size="lg">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            Änderungen speichern
          </Button>
        </div>
      </form>
    </div>
  );
}
