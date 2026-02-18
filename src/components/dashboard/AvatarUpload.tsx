import { useState, useCallback } from 'react';
import { Camera, Loader2, X } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const OUTPUT_SIZE = 400;
const COMPRESSION_OPTIONS = {
  maxSizeMB: 0.5,
  maxWidthOrHeight: OUTPUT_SIZE,
  useWebWorker: true,
  fileType: 'image/webp' as const,
  initialQuality: 0.85,
};

// Crop image to square (centered) before compression
async function cropToSquare(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const size = Math.min(img.width, img.height);
      const offsetX = (img.width - size) / 2;
      const offsetY = (img.height - size) / 2;

      const canvas = document.createElement('canvas');
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context not available'));
        return;
      }

      // Draw the centered square portion scaled to OUTPUT_SIZE
      ctx.drawImage(
        img,
        offsetX, offsetY, size, size,
        0, 0, OUTPUT_SIZE, OUTPUT_SIZE
      );

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        },
        'image/png',
        1
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

interface AvatarUploadProps {
  userId: string;
  currentAvatarUrl: string | null;
  userName: string | null;
  onAvatarChange: (newUrl: string | null) => void;
  disabled?: boolean;
}

export function AvatarUpload({
  userId,
  currentAvatarUrl,
  userName,
  onAvatarChange,
  disabled = false,
}: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const initials = userName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?';

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Reset input
      e.target.value = '';

      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: 'Ungültiger Dateityp',
          description: 'Bitte wähle ein Bild (JPG, PNG, WebP).',
          variant: 'destructive',
        });
        return;
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast({
          title: 'Datei zu groß',
          description: `Maximale Größe: ${MAX_FILE_SIZE_MB} MB`,
          variant: 'destructive',
        });
        return;
      }

      setIsUploading(true);

      try {
        // Crop to square first
        const croppedBlob = await cropToSquare(file);
        const croppedFile = new File([croppedBlob], 'avatar.png', { type: 'image/png' });

        // Compress image
        const compressedFile = await imageCompression(croppedFile, COMPRESSION_OPTIONS);

        // Upload to storage
        const fileName = `avatar.webp`;
        const filePath = `${userId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, compressedFile, {
            contentType: 'image/webp',
            upsert: true,
          });

        if (uploadError) throw uploadError;

        // Get public URL with cache buster
        const { data: urlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);

        const newUrl = `${urlData.publicUrl}?t=${Date.now()}`;

        // Update profiles table
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ avatar_url: newUrl })
          .eq('id', userId);

        if (updateError) throw updateError;

        onAvatarChange(newUrl);

        toast({
          title: 'Profilbild aktualisiert',
          description: 'Dein neues Profilbild wurde gespeichert.',
        });
      } catch (error) {
        console.error('Avatar upload error:', error);
        toast({
          title: 'Fehler beim Hochladen',
          description: 'Bitte versuche es erneut.',
          variant: 'destructive',
        });
      } finally {
        setIsUploading(false);
      }
    },
    [userId, onAvatarChange, toast]
  );

  const handleRemoveAvatar = useCallback(async () => {
    if (!currentAvatarUrl) return;

    setIsUploading(true);

    try {
      // Delete from storage
      const filePath = `${userId}/avatar.webp`;
      await supabase.storage.from('avatars').remove([filePath]);

      // Update profiles table
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', userId);

      if (updateError) throw updateError;

      onAvatarChange(null);

      toast({
        title: 'Profilbild entfernt',
        description: 'Dein Profilbild wurde gelöscht.',
      });
    } catch (error) {
      console.error('Avatar removal error:', error);
      toast({
        title: 'Fehler beim Entfernen',
        description: 'Bitte versuche es erneut.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  }, [userId, currentAvatarUrl, onAvatarChange, toast]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <Avatar className="h-24 w-24">
          <AvatarImage src={currentAvatarUrl || undefined} alt={userName || 'Profilbild'} />
          <AvatarFallback className="text-2xl font-medium bg-primary/10 text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>

        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/80">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}

        <label
          className={cn(
            'absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-colors hover:bg-primary/90',
            (disabled || isUploading) && 'pointer-events-none opacity-50'
          )}
        >
          <Camera className="h-4 w-4" />
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFileChange}
            disabled={disabled || isUploading}
          />
        </label>
      </div>

      {currentAvatarUrl && (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRemoveAvatar}
          disabled={disabled || isUploading}
          className="text-muted-foreground hover:text-destructive"
        >
          <X className="mr-1 h-4 w-4" />
          Bild entfernen
        </Button>
      )}

      <p className="text-xs text-muted-foreground text-center">
        Max. {MAX_FILE_SIZE_MB} MB • JPG, PNG, WebP
      </p>
      <p className="text-xs text-muted-foreground text-center">
        Empfohlen: quadratisches Bild (1:1). <br className="hidden sm:inline" />
        Andere Formate werden automatisch zentriert zugeschnitten.
      </p>
    </div>
  );
}
