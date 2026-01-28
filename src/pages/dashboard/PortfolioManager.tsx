import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Plus, Trash2, GripVertical, ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { INDUSTRIES } from '@/lib/constants';
import type { Database } from '@/integrations/supabase/types';

type PortfolioImage = Database['public']['Tables']['portfolio_images']['Row'];

const imageSchema = z.object({
  image_url: z.string().url('Bitte gib eine gültige Bild-URL ein'),
  title: z.string().max(100, 'Titel darf maximal 100 Zeichen haben').optional(),
  description: z.string().max(500, 'Beschreibung darf maximal 500 Zeichen haben').optional(),
  industry: z.string().min(1, 'Bitte wähle eine Branche'),
});

type ImageFormData = z.infer<typeof imageSchema>;

export default function PortfolioManager() {
  const { designerProfile } = useAuth();
  const [images, setImages] = useState<PortfolioImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [deleteImageId, setDeleteImageId] = useState<string | null>(null);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ImageFormData>({
    resolver: zodResolver(imageSchema),
  });

  const fetchImages = async () => {
    if (!designerProfile?.id) return;

    try {
      const { data, error } = await supabase
        .from('portfolio_images')
        .select('*')
        .eq('designer_id', designerProfile.id)
        .order('display_order', { ascending: true });

      if (error) throw error;
      setImages(data || []);
    } catch (error) {
      console.error('Error fetching portfolio images:', error);
      toast({
        title: 'Fehler',
        description: 'Portfolio konnte nicht geladen werden.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, [designerProfile?.id]);

  const onAddImage = async (data: ImageFormData) => {
    if (!designerProfile?.id) return;

    setIsSaving(true);

    try {
      const { error } = await supabase.from('portfolio_images').insert({
        designer_id: designerProfile.id,
        image_url: data.image_url,
        title: data.title || null,
        description: data.description || null,
        industry: data.industry as any,
        display_order: images.length,
      });

      if (error) throw error;

      toast({
        title: 'Bild hinzugefügt',
        description: 'Das Bild wurde zu deinem Portfolio hinzugefügt.',
      });

      reset();
      setIsAddDialogOpen(false);
      fetchImages();
    } catch (error) {
      console.error('Error adding image:', error);
      toast({
        title: 'Fehler',
        description: 'Das Bild konnte nicht hinzugefügt werden.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const onDeleteImage = async () => {
    if (!deleteImageId) return;

    setIsSaving(true);

    try {
      const { error } = await supabase
        .from('portfolio_images')
        .delete()
        .eq('id', deleteImageId);

      if (error) throw error;

      toast({
        title: 'Bild gelöscht',
        description: 'Das Bild wurde aus deinem Portfolio entfernt.',
      });

      setDeleteImageId(null);
      fetchImages();
    } catch (error) {
      console.error('Error deleting image:', error);
      toast({
        title: 'Fehler',
        description: 'Das Bild konnte nicht gelöscht werden.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Portfolio</h1>
          <p className="text-muted-foreground">
            Verwalte deine Portfolio-Bilder ({images.length}/10)
          </p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button disabled={images.length >= 10}>
              <Plus className="mr-2 h-4 w-4" />
              Bild hinzufügen
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Neues Bild hinzufügen</DialogTitle>
              <DialogDescription>
                Füge ein Bild zu deinem Portfolio hinzu
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onAddImage)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="image_url">Bild-URL *</Label>
                <Input
                  id="image_url"
                  placeholder="https://example.com/image.jpg"
                  {...register('image_url')}
                  disabled={isSaving}
                />
                {errors.image_url && (
                  <p className="text-sm text-destructive">{errors.image_url.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Titel (optional)</Label>
                <Input
                  id="title"
                  placeholder="Projektname"
                  {...register('title')}
                  disabled={isSaving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Branche *</Label>
                <Select
                  value={watch('industry') || ''}
                  onValueChange={(value) => setValue('industry', value)}
                  disabled={isSaving}
                >
                  <SelectTrigger id="industry">
                    <SelectValue placeholder="Wähle eine Branche" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDUSTRIES.map((ind) => (
                      <SelectItem key={ind.id} value={ind.id}>
                        {ind.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.industry && (
                  <p className="text-sm text-destructive">{errors.industry.message}</p>
                )}
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Abbrechen
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Hinzufügen
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {images.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Du hast noch keine Portfolio-Bilder hinzugefügt.
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Erstes Bild hinzufügen
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <Card key={image.id} className="overflow-hidden">
              <div className="relative aspect-video">
                <img
                  src={image.image_url}
                  alt={image.title || `Portfolio Bild ${index + 1}`}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/placeholder.svg';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-2 right-2 flex gap-2">
                    <Button
                      size="icon"
                      variant="secondary"
                      onClick={() => window.open(image.image_url, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={() => setDeleteImageId(image.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
              <CardContent className="p-3">
                <p className="font-medium truncate">
                  {image.title || `Bild ${index + 1}`}
                </p>
                <p className="text-sm text-muted-foreground">
                  {INDUSTRIES.find((i) => i.id === image.industry)?.label || image.industry}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteImageId} onOpenChange={() => setDeleteImageId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bild löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Möchtest du dieses Bild wirklich aus deinem Portfolio entfernen?
              Diese Aktion kann nicht rückgängig gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={onDeleteImage}
              disabled={isSaving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
