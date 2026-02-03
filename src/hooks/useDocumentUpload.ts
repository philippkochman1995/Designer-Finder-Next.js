import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

export type UploadState = 'idle' | 'validating' | 'uploading' | 'success' | 'error';

interface UseDocumentUploadOptions {
  bucketName?: string;
  folderPath: string;
}

interface UploadResult {
  url: string;
  path: string;
}

export function useDocumentUpload({ bucketName = 'verification-documents', folderPath }: UseDocumentUploadOptions) {
  const [state, setState] = useState<UploadState>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setState('idle');
    setProgress(0);
    setError(null);
  }, []);

  const validateFile = useCallback((file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Nur PDF, JPG, PNG oder WebP Dateien sind erlaubt.';
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `Die Datei ist zu groß. Maximale Größe: ${MAX_FILE_SIZE_MB} MB`;
    }
    return null;
  }, []);

  const uploadDocument = useCallback(async (file: File): Promise<UploadResult | null> => {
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
      // Upload
      setState('uploading');
      setProgress(30);
      
      const fileExtension = file.name.split('.').pop() || 'pdf';
      const fileName = `${crypto.randomUUID()}.${fileExtension}`;
      const filePath = `${folderPath}/${fileName}`;
      
      const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      setProgress(100);
      setState('success');

      // For private buckets, we store the path and generate signed URLs when needed
      return {
        url: filePath, // Store path, not public URL (bucket is private)
        path: filePath,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload fehlgeschlagen';
      setError(message);
      setState('error');
      return null;
    }
  }, [bucketName, folderPath, reset, validateFile]);

  const deleteDocument = useCallback(async (path: string): Promise<boolean> => {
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

  const getSignedUrl = useCallback(async (path: string, expiresIn = 3600): Promise<string | null> => {
    try {
      const { data, error } = await supabase.storage
        .from(bucketName)
        .createSignedUrl(path, expiresIn);
      
      if (error) throw error;
      return data.signedUrl;
    } catch (err) {
      console.error('Error creating signed URL:', err);
      return null;
    }
  }, [bucketName]);

  return {
    state,
    progress,
    error,
    uploadDocument,
    deleteDocument,
    getSignedUrl,
    reset,
  };
}
