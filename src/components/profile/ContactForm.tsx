import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { useTrackEvent } from '@/hooks/useTrackEvent';
import { supabase } from '@/integrations/supabase/client';

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name muss mindestens 2 Zeichen haben')
    .max(100, 'Name darf maximal 100 Zeichen haben'),
  email: z
    .string()
    .trim()
    .email('Bitte gib eine gültige E-Mail-Adresse ein')
    .max(255, 'E-Mail darf maximal 255 Zeichen haben'),
  message: z
    .string()
    .trim()
    .min(10, 'Nachricht muss mindestens 10 Zeichen haben')
    .max(2000, 'Nachricht darf maximal 2000 Zeichen haben'),
});

type ContactFormData = z.infer<typeof contactSchema>;

interface ContactFormProps {
  designerId: string;
  designerName: string;
  designerAvatarUrl?: string | null;
}

const MIN_SUBMIT_TIME_MS = 3000;

export function ContactForm({ designerId, designerName, designerAvatarUrl }: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();
  const { trackEvent } = useTrackEvent();
  const honeypotRef = useRef<HTMLInputElement>(null);
  const formLoadedAt = useRef(Date.now());
  const firstName = designerName.split(' ')[0];
  const initials = designerName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    // Bot detection: honeypot filled or submitted too fast → fake success
    const isBot =
      (honeypotRef.current && honeypotRef.current.value.length > 0) ||
      Date.now() - formLoadedAt.current < MIN_SUBMIT_TIME_MS;

    if (isBot) {
      setIsSubmitted(true);
      reset();
      toast({
        title: 'Anfrage gesendet!',
        description: `Deine Nachricht wurde an ${firstName} übermittelt.`,
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const { data: insertedRow, error } = await supabase.from('contact_requests').insert({
        designer_id: designerId,
        sender_name: data.name,
        sender_email: data.email,
        message: data.message,
      }).select('id').single();

      if (error) throw error;

      // Fire-and-forget: notify designer via email
      if (insertedRow?.id) {
        supabase.functions.invoke('notify-contact-request', {
          body: { contactRequestId: insertedRow.id },
        }).catch((err) => console.error('Email notification failed:', err));
      }

      // Track successful contact
      trackEvent('contact', designerId);

      setIsSubmitted(true);
      reset();
      toast({
        title: 'Anfrage gesendet!',
        description: `Deine Nachricht wurde an ${firstName} übermittelt.`,
      });
    } catch (error) {
      console.error('Contact form error:', error);
      toast({
        title: 'Fehler beim Senden',
        description: 'Bitte versuche es später erneut.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="rounded-xl border bg-card p-6 text-center">
        <div className="mb-4 flex justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Send className="h-6 w-6 text-primary" />
          </div>
        </div>
        <h3 className="mb-2 text-lg font-semibold text-foreground">
          Anfrage gesendet!
        </h3>
        <p className="text-sm text-muted-foreground">
          {firstName} wird sich bei dir melden.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => setIsSubmitted(false)}
        >
          Weitere Anfrage senden
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="mb-4 flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarImage src={designerAvatarUrl || undefined} alt={designerName} />
          <AvatarFallback className="bg-primary/10 text-primary font-medium">
            {initials}
          </AvatarFallback>
        </Avatar>
        <h3 className="text-lg font-semibold text-foreground">
          {firstName} für ein Projekt anfragen
        </h3>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Honeypot field – invisible to real users, bots fill it */}
        <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
          <label htmlFor="website">Website</label>
          <input
            type="text"
            id="website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            ref={honeypotRef}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">Dein Name</Label>
          <Input
            id="name"
            placeholder="Max Mustermann"
            {...register('name')}
            aria-invalid={!!errors.name}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Deine E-Mail</Label>
          <Input
            id="email"
            type="email"
            placeholder="max@beispiel.at"
            {...register('email')}
            aria-invalid={!!errors.email}
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">Projektbeschreibung</Label>
          <Textarea
            id="message"
            placeholder="Beschreibe dein Projekt: Was brauchst du? Welcher Zeitrahmen? Welches Budget?"
            rows={5}
            {...register('message')}
            aria-invalid={!!errors.message}
          />
          {errors.message && (
            <p className="text-sm text-destructive">{errors.message.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Wird gesendet...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Anfrage senden
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
