import { useState } from 'react';
import { Share2, Copy, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useCreateShareLink } from '@/hooks/useSharedList';

export function ShareListDialog() {
  const { favoriteIds, count } = useFavorites();
  const { createShareLink, isCreating, shareUrl, error, reset } = useCreateShareLink();
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      reset();
      setCopied(false);
    }
  };

  const handleShare = async () => {
    await createShareLink(favoriteIds);
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={count === 0}>
          <Share2 className="mr-2 h-4 w-4" />
          Merkliste teilen
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Merkliste teilen</DialogTitle>
          <DialogDescription>
            Erstelle einen Link, um deine Merkliste mit anderen zu teilen.
          </DialogDescription>
        </DialogHeader>

        {!shareUrl ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {count} Designer in deiner Merkliste. Klicke auf "Link erstellen", um einen 
              teilbaren Link zu generieren.
            </p>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            <Button 
              onClick={handleShare} 
              disabled={isCreating}
              className="w-full"
            >
              {isCreating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Link wird erstellt...
                </>
              ) : (
                'Link erstellen'
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                value={shareUrl}
                readOnly
                className="flex-1"
              />
              <Button 
                size="icon" 
                variant="outline"
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            {copied && (
              <p className="text-sm text-green-600">
                Link wurde in die Zwischenablage kopiert!
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Dieser Link ist 30 Tage gültig.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
