import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, ExternalLink, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { INDUSTRIES } from '@/lib/constants';
import type { Database } from '@/integrations/supabase/types';

type PortfolioImage = Database['public']['Tables']['portfolio_images']['Row'];

interface SortablePortfolioCardProps {
  image: PortfolioImage;
  index: number;
  onDelete: (image: PortfolioImage) => void;
}

export function SortablePortfolioCard({ image, index, onDelete }: SortablePortfolioCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: image.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <Card ref={setNodeRef} style={style} className="overflow-hidden">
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
              onClick={() => onDelete(image)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="absolute left-2 top-2 rounded-md bg-background/80 p-1.5 cursor-grab active:cursor-grabbing hover:bg-background transition-colors touch-none"
          aria-label="Reihenfolge ändern"
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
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
  );
}
