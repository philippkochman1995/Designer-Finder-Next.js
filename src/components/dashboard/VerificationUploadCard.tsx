import { useState, useRef, useMemo } from 'react';
import { Upload, FileCheck, Clock, XCircle, Loader2, Trash2, Lock, AlertTriangle } from 'lucide-react';
import { Link } from '@/integrations/router/compat';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useDocumentUpload } from '@/hooks/useDocumentUpload';
import type { Database } from '@/integrations/supabase/types';

type VerificationType = Database['public']['Enums']['verification_type'];
type VerificationStatus = Database['public']['Enums']['verification_status'];

interface VerificationUploadCardProps {
  type: VerificationType;
  title: string;
  description: string;
  uploadHint: string;
  icon: React.ReactNode;
  designerId: string;
  /** Primary verification status from designer_profiles (experience_verified, is_student, is_award_winner) */
  isVerified: boolean;
  /** Request status from verification_requests table (only used if isVerified is false) */
  currentStatus?: VerificationStatus | null;
  adminNotes?: string | null;
  /** For experience type: display the verified years (e.g., "5+ Jahre") */
  verifiedYearsExperience?: string | null;
  onSubmit: (documentPath: string) => Promise<void>;
  onDelete?: () => Promise<void>;
  onToggleVisibility?: (visible: boolean) => void;
  isSubmitting?: boolean;
  disabled?: boolean;
  /** If true, the card is locked behind a paid tier */
  locked?: boolean;
  /** Message shown when locked, e.g. "Upgrade deinen Plan, um deine Awards anzuzeigen." */
  lockedMessage?: string;
  /** ISO date when verification was approved (for expiry display) */
  approvedAt?: string | null;
  /** Duration hint shown on the card */
  expiryHint?: string;
  /** Whether the badge is shown on the public profile */
  showOnProfile?: boolean;
}

export function VerificationUploadCard({
  type,
  title,
  description,
  uploadHint,
  icon,
  designerId,
  isVerified,
  currentStatus,
  adminNotes,
  verifiedYearsExperience,
  onSubmit,
  onDelete,
  onToggleVisibility,
  isSubmitting = false,
  disabled = false,
  locked = false,
  lockedMessage,
  approvedAt,
  expiryHint,
  showOnProfile = true,
}: VerificationUploadCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const { state, progress, error, uploadDocument, reset } = useDocumentUpload({
    folderPath: designerId,
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      reset();
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;

    const result = await uploadDocument(selectedFile);
    if (result) {
      await onSubmit(result.path);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCancel = () => {
    setSelectedFile(null);
    reset();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isUploading = state === 'uploading' || state === 'validating';
  const hasError = state === 'error';
  
  // Primary status comes from designer_profiles (isVerified prop)
  // verification_requests is only used for pending/rejected states when not yet verified
  const isApproved = isVerified;
  const isPending = !isVerified && currentStatus === 'pending';
  const isRejected = !isVerified && currentStatus === 'rejected';
  const canUpload = !isVerified && (!currentStatus || currentStatus === 'rejected');

  // Calculate expiry info for approved student verifications
  const expiryInfo = useMemo(() => {
    if (!isApproved || !approvedAt) return null;
    const approved = new Date(approvedAt);
    const expiresAt = new Date(approved.getTime() + 365 * 24 * 60 * 60 * 1000);
    const now = new Date();
    const daysLeft = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return {
      expiresAt,
      daysLeft,
      expiresFormatted: expiresAt.toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    };
  }, [isApproved, approvedAt]);

  // Locked state – feature not available on current tier
  if (locked) {
    return (
      <Card className="border-muted bg-muted/30">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              {icon}
            </div>
            <div>
              <CardTitle className="text-base text-muted-foreground">{title}</CardTitle>
            </div>
          </div>
          <CardDescription className="text-sm">{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 rounded-lg border border-dashed border-muted-foreground/30 p-4">
            <Lock className="h-5 w-5 shrink-0 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">
                {lockedMessage || 'Upgrade deinen Plan, um dieses Feature freizuschalten.'}
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard/mitgliedschaft">Upgrade</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn(
      'transition-colors',
      isApproved && 'border-primary/30 bg-primary/5',
      isRejected && 'border-destructive/30 bg-destructive/5'
    )}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className={cn(
              'flex h-8 w-8 items-center justify-center rounded-lg',
              isApproved ? 'bg-primary text-primary-foreground' : 'bg-muted'
            )}>
              {icon}
            </div>
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              {currentStatus && (
                <div className="mt-1">
                  {isPending && (
                    <Badge variant="secondary" className="gap-1 text-xs">
                      <Clock className="h-3 w-3" />
                      Wird geprüft
                    </Badge>
                  )}
                  {isApproved && (
                    <Badge variant="default" className="gap-1 text-xs bg-primary">
                      <FileCheck className="h-3 w-3" />
                      Verifiziert
                    </Badge>
                  )}
                  {isRejected && (
                    <Badge variant="destructive" className="gap-1 text-xs">
                      <XCircle className="h-3 w-3" />
                      Abgelehnt
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {isPending && onDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              disabled={disabled}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
        <CardDescription className="text-sm">{description}</CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Show rejection notes if rejected */}
        {isRejected && adminNotes && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            <p className="font-medium">Grund der Ablehnung:</p>
            <p>{adminNotes}</p>
          </div>
        )}

        {/* Show upload zone if not verified and (no request or rejected) */}
        {canUpload && (
          <>
            <p className="text-xs text-muted-foreground">{uploadHint}</p>
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={handleFileSelect}
              className="hidden"
              disabled={disabled || isUploading}
            />
            
            {!selectedFile ? (
              <button
                type="button"
                onClick={handleUploadClick}
                disabled={disabled || isUploading}
                className={cn(
                  'flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
                  'hover:border-primary hover:bg-muted/50',
                  'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
                  disabled && 'cursor-not-allowed opacity-50'
                )}
              >
                <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium">Dokument hochladen</p>
                <p className="text-xs text-muted-foreground">PDF, JPG, PNG bis 10 MB</p>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 rounded-lg bg-muted p-3">
                  <FileCheck className="h-5 w-5 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                
                {isUploading && (
                  <Progress value={progress} className="h-2" />
                )}
                
                {hasError && error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}
                
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCancel}
                    disabled={isUploading || isSubmitting}
                    className="flex-1"
                  >
                    Abbrechen
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSubmit}
                    disabled={isUploading || isSubmitting || hasError}
                    className="flex-1"
                  >
                    {(isUploading || isSubmitting) && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Zur Prüfung einreichen
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Pending state - just show info */}
        {isPending && (
          <div className="rounded-md bg-muted/50 p-3 text-sm text-muted-foreground">
            <p>Dein Dokument wird derzeit von unserem Team geprüft. Du wirst benachrichtigt, sobald die Prüfung abgeschlossen ist.</p>
          </div>
        )}

        {/* Approved state - show success with years if available */}
        {isApproved && (
          <div className="space-y-2">
            <div className="rounded-md bg-primary/10 p-3 text-sm text-primary">
              <p>
                {type === 'experience' && verifiedYearsExperience
                  ? `Deine Verifizierung wurde bestätigt: ${verifiedYearsExperience} Berufserfahrung`
                  : 'Deine Verifizierung wurde bestätigt und wird auf deinem Profil angezeigt.'}
              </p>
            </div>
            {expiryInfo && (
              <div className={cn(
                'flex items-start gap-2 rounded-md p-3 text-sm',
                expiryInfo.daysLeft <= 30 ? 'bg-amber-50 text-amber-700' : 'bg-muted/50 text-muted-foreground'
              )}>
                {expiryInfo.daysLeft <= 30 && <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />}
                <p>
                  {expiryInfo.daysLeft <= 30
                    ? `Deine Verifizierung läuft in ${expiryInfo.daysLeft} Tagen ab (${expiryInfo.expiresFormatted}). Bitte lade rechtzeitig ein neues Dokument hoch.`
                    : `Gültig bis ${expiryInfo.expiresFormatted}. Danach ist ein neuer Upload erforderlich.`}
                </p>
              </div>
            )}
            {onToggleVisibility && (
              <div className="flex items-center justify-between rounded-md bg-muted/50 p-3">
                <Label htmlFor={`show-${type}`} className="text-sm text-muted-foreground cursor-pointer">
                  Auf Profil anzeigen
                </Label>
                <Switch
                  id={`show-${type}`}
                  checked={showOnProfile}
                  onCheckedChange={onToggleVisibility}
                />
              </div>
            )}
          </div>
        )}

        {/* Expiry hint for upload zone */}
        {expiryHint && canUpload && (
          <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
            <p>{expiryHint}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
