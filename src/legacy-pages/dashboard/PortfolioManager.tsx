"use client";
import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Plus, Crown } from 'lucide-react';
import { Link } from '@/integrations/router/compat';
import { useQueryClient } from '@tanstack/react-query';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { INDUSTRIES } from '@/lib/constants';
import { useImageUpload } from '@/hooks/useImageUpload';
import { ImageUploadZone } from '@/components/dashboard/ImageUploadZone';
import { SortablePortfolioCard } from '@/components/dashboard/SortablePortfolioCard';
import { getPortfolioLimit, TIER_CONFIG, type MembershipTier } from '@/lib/membership';
import type { Database } from '@/integrations/supabase/types';

type PortfolioImage = Database['public']['Tables']['portfolio_images']['Row'];

const imageSchema = z.object({
  title: z.string().max(100, 'Titel darf maximal 100 Zeichen haben').optional(),
  industry: z.string().min(1, 'Bitte wähle eine Branche'),
});

type ImageFormData = z.infer<typeof imageSchema>;

export default function PortfolioManager() {
  const { designerProfile } = useAuth();
  const queryClient = useQueryClient();
  const [images, setImages] = useState<PortfolioImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [deleteImageId, setDeleteImageId] = useState<string | null>(null);
  const [deleteImagePath, setDeleteImagePath] = useState<string | null>(null);
  const { toast } = useToast();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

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

  const { 
    state: uploadState, 
    progress: uploadProgress, 
    error: uploadError, 
    uploadImage, 
    deleteImage: deleteStorageImage,
    reset: resetUpload 
  } = useImageUpload({
    folderPath: designerProfile?.id || '',
  });

  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const fetchImages = useCallback(async () => {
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
  }, [designerProfile?.id, toast]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const handleFileSelect = useCallback((file: File) => {
    setPendingFile(file);
  }, []);

  const onAddImage = async (data: ImageFormData) => {
    if (!designerProfile?.id || !pendingFile) return;

    setIsSaving(true);

    try {
      // Upload to storage
      const result = await uploadImage(pendingFile);
      if (!result) {
        setIsSaving(false);
        return;
      }

      // Save to database
      const { error } = await supabase.from('portfolio_images').insert({
        designer_id: designerProfile.id,
        image_url: result.url,
        title: data.title || null,
        description: null,
        industry: data.industry as Database['public']['Enums']['industry_type'],
        display_order: images.length,
      });

      if (error) {
        // Rollback: delete uploaded file
        await deleteStorageImage(result.path);
        throw error;
      }

      toast({
        title: 'Bild hinzugefügt',
        description: 'Das Bild wurde zu deinem Portfolio hinzugefügt.',
      });

      reset();
      resetUpload();
      setPendingFile(null);
      setIsAddDialogOpen(false);
      fetchImages();
      queryClient.invalidateQueries({ queryKey: ['profile-completeness'] });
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

  const handleDeleteClick = (image: PortfolioImage) => {
    setDeleteImageId(image.id);
    // Extract storage path from URL
    const url = image.image_url;
    const bucketPath = url.includes('/portfolio-images/') 
      ? url.split('/portfolio-images/')[1] 
      : null;
    setDeleteImagePath(bucketPath);
  };

  const onDeleteImage = async () => {
    if (!deleteImageId) return;

    setIsSaving(true);

    try {
      // Delete from storage if path exists
      if (deleteImagePath) {
        await deleteStorageImage(deleteImagePath);
      }

      // Delete from database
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
      setDeleteImagePath(null);
      fetchImages();
      queryClient.invalidateQueries({ queryKey: ['profile-completeness'] });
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

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = images.findIndex((img) => img.id === active.id);
    const newIndex = images.findIndex((img) => img.id === over.id);
    const reordered = arrayMove(images, oldIndex, newIndex);

    // Optimistic update
    setImages(reordered);

    // Persist new order to DB
    try {
      const updates = reordered.map((img, idx) =>
        supabase
          .from('portfolio_images')
          .update({ display_order: idx })
          .eq('id', img.id)
      );
      const results = await Promise.all(updates);
      const failed = results.find((r) => r.error);
      if (failed?.error) throw failed.error;

      toast({ title: 'Reihenfolge gespeichert' });
    } catch (error) {
      console.error('Error saving order:', error);
      toast({
        title: 'Fehler',
        description: 'Die Reihenfolge konnte nicht gespeichert werden.',
        variant: 'destructive',
      });
      fetchImages(); // Revert
    }
  };

  const handleDialogClose = (open: boolean) => {
    if (!open) {
      reset();
      resetUpload();
      setPendingFile(null);
    }
    setIsAddDialogOpen(open);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const canSubmit = pendingFile && uploadState !== 'error' && watch('industry');

  // Get membership tier and limit
  const membershipTier = (designerProfile?.membership_tier || 'free') as MembershipTier;
  const portfolioLimit = getPortfolioLimit(membershipTier);
  const isAtLimit = images.length >= portfolioLimit;
  const nextTier = membershipTier === 'free' ? 'plus' : membershipTier === 'plus' ? 'studio' : membershipTier === 'studio' ? 'agency' : null;
  const nextTierLimit = nextTier ? TIER_CONFIG[nextTier].features.portfolioImages : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Portfolio</h1>
          <p className="text-muted-foreground">
            Verwalte deine Portfolio-Bilder ({images.length}/{portfolioLimit})
          </p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={handleDialogClose}>
          <DialogTrigger asChild>
            <Button disabled={isAtLimit}>
              <Plus className="mr-2 h-4 w-4" />
              Bild hinzufügen
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Neues Bild hinzufügen</DialogTitle>
              <DialogDescription>
                Lade ein Bild hoch (max. 5 MB, wird automatisch komprimiert)
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onAddImage)} className="space-y-4">
              <div className="space-y-2">
                <Label>Bild *</Label>
                <ImageUploadZone
                  onFileSelect={handleFileSelect}
                  state={uploadState}
                  progress={uploadProgress}
                  error={uploadError}
                  onReset={() => {
                    resetUpload();
                    setPendingFile(null);
                  }}
                  disabled={isSaving}
                  selectedFile={pendingFile}
                />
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
                <Button type="button" variant="outline" onClick={() => handleDialogClose(false)}>
                  Abbrechen
                </Button>
                <Button type="submit" disabled={isSaving || !canSubmit}>
                  {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Hinzufügen
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Upgrade hint when at limit */}
      {isAtLimit && nextTier && (
        <Alert className="border-primary/20 bg-primary/5">
          <Crown className="h-4 w-4 text-primary" />
          <AlertDescription className="flex items-center justify-between">
            <span>
              Du hast dein Limit von {portfolioLimit} Bildern erreicht. 
              Mit {TIER_CONFIG[nextTier].displayName} kannst du bis zu {nextTierLimit} Bilder hochladen.
            </span>
            <Button asChild size="sm" className="ml-4">
              <Link to="/dashboard/mitgliedschaft">Upgrade</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}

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
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={images.map((img) => img.id)} strategy={rectSortingStrategy}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image, index) => (
                <SortablePortfolioCard
                  key={image.id}
                  image={image}
                  index={index}
                  onDelete={handleDeleteClick}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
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
