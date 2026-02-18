import { useCallback, useState, useEffect } from 'react';
import { Upload, X, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import type { UploadState } from '@/hooks/useImageUpload';

interface ImageUploadZoneProps {
  onFileSelect: (file: File) => void;
  state: UploadState;
  progress: number;
  error: string | null;
  onReset: () => void;
  disabled?: boolean;
  selectedFile?: File | null;
}

export function ImageUploadZone({
  onFileSelect,
  state,
  progress,
  error,
  onReset,
  disabled = false,
  selectedFile,
}: ImageUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Generate preview URL when file is selected
  useEffect(() => {
    if (selectedFile) {
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [selectedFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      onFileSelect(file);
    }
  }, [disabled, onFileSelect]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
    // Reset input so same file can be selected again
    e.target.value = '';
  }, [onFileSelect]);

  const handleClearPreview = useCallback(() => {
    setPreviewUrl(null);
    onReset();
  }, [onReset]);

  const isProcessing = state === 'validating' || state === 'compressing' || state === 'uploading';

  const getStatusText = () => {
    switch (state) {
      case 'validating':
        return 'Validiere...';
      case 'compressing':
        return 'Komprimiere Bild...';
      case 'uploading':
        return 'Lade hoch...';
      case 'success':
        return 'Upload erfolgreich!';
      case 'error':
        return error || 'Fehler beim Upload';
      default:
        return null;
    }
  };

  if (state === 'error') {
    return (
      <div className="rounded-lg border-2 border-destructive/50 bg-destructive/10 p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="outline" size="sm" onClick={handleClearPreview}>
            <X className="mr-2 h-4 w-4" />
            Erneut versuchen
          </Button>
        </div>
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div className="rounded-lg border-2 border-dashed border-primary/50 bg-primary/5 p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Vorschau"
              className="mb-2 h-24 w-auto rounded object-contain opacity-50"
            />
          )}
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{getStatusText()}</p>
          <Progress value={progress} className="w-full max-w-xs" />
        </div>
      </div>
    );
  }

  // Show preview when file is selected but not yet processing
  if (previewUrl && state === 'idle') {
    return (
      <div className="rounded-lg border-2 border-dashed border-primary/50 bg-primary/5 p-4">
        <div className="flex flex-col items-center gap-3">
          <img
            src={previewUrl}
            alt="Vorschau"
            className="max-h-40 w-auto rounded object-contain"
          />
          <p className="text-sm text-muted-foreground truncate max-w-full">
            {selectedFile?.name}
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearPreview}
            className="text-muted-foreground hover:text-destructive"
          >
            <X className="mr-2 h-4 w-4" />
            Anderes Bild wählen
          </Button>
        </div>
      </div>
    );
  }

  return (
    <label
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
        isDragging
          ? 'border-primary bg-primary/10'
          : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50',
        disabled && 'cursor-not-allowed opacity-50'
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleFileChange}
        disabled={disabled}
      />
      <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
      <p className="text-sm font-medium">
        Bild hierher ziehen oder klicken
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Empfohlen: WebP oder JPG, max. 5 MB
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Querformat (16:9 oder 4:3) für beste Darstellung
      </p>
    </label>
  );
}
