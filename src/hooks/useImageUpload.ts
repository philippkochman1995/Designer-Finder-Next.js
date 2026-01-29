import { useState, useCallback } from 'react';
import imageCompression from 'browser-image-compression';
import { supabase } from '@/integrations/supabase/client';

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const COMPRESSION_OPTIONS = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1500,
  useWebWorker: true,
  fileType: 'image/webp' as const,
  initialQuality: 0.8,
};

export type UploadState = 'idle' | 'validating' | 'compressing' | 'uploading' | 'success' | 'error';

interface UseImageUploadOptions {
  bucketName?: string;
  folderPath: string;
}

interface UploadResult {
  url: string;
  path: string;
}

export function useImageUpload({ bucketName = 'portfolio-images', folderPath }: UseImageUploadOptions) {
  const [state, setState] = useState<UploadState>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setState('idle');
    setProgress(0);
    setError(null);
  }, []);

  const validateFile = useCallback((file: File): string | null => {
    if (!file.type.startsWith('image/')) {
      return 'Nur Bilddateien sind erlaubt (JPG, PNG, WebP, etc.)';
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `Die Datei ist zu groß. Maximale Größe: ${MAX_FILE_SIZE_MB} MB`;
    }
    return null;
  }, []);

  const uploadImage = useCallback(async (file: File): Promise<UploadResult | null> => {
    reset();
    
    // Validation
    setState('validating');
    setProgress(10);
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      setState('error');
      return null;
    }

    try {
      // Compression
      setState('compressing');
      setProgress(30);
      
      const compressedFile = await imageCompression(file, {
        ...COMPRESSION_OPTIONS,
        onProgress: (p) => {
          // Map compression progress to 30-70%
          setProgress(30 + Math.round(p * 0.4));
        },
      });

      // Upload
      setState('uploading');
      setProgress(75);
      
      const fileName = `${crypto.randomUUID()}.webp`;
      const filePath = `${folderPath}/${fileName}`;
      
      const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, compressedFile, {
          contentType: 'image/webp',
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      setProgress(100);
      setState('success');

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath);

      return {
        url: urlData.publicUrl,
        path: filePath,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload fehlgeschlagen';
      setError(message);
      setState('error');
      return null;
    }
  }, [bucketName, folderPath, reset, validateFile]);

  const deleteImage = useCallback(async (path: string): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase.storage
        .from(bucketName)
        .remove([path]);
      
      if (deleteError) {
        throw new Error(deleteError.message);
      }
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Löschen fehlgeschlagen';
      setError(message);
      return false;
    }
  }, [bucketName]);

  return {
    state,
    progress,
    error,
    uploadImage,
    deleteImage,
    reset,
  };
}
