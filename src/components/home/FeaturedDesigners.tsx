import { useNavigate } from "@/integrations/router/compat";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DesignerCard } from "@/components/designers/DesignerCard";
import { useDesigners } from "@/hooks/useDesigners";
import { Skeleton } from "@/components/ui/skeleton";

export function FeaturedDesigners() {
  const navigate = useNavigate();
  const { data: designers, isLoading } = useDesigners();

  const featured = designers?.slice(0, 4) ?? [];

  if (!isLoading && featured.length === 0) return null;

  return (
    <section className="py-8 md:hidden">
      <div className="container">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Designer:innen entdecken</h2>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                <Skeleton className="mt-3 h-4 w-3/4" />
                <Skeleton className="mt-2 h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {featured.map((designer) => (
              <DesignerCard key={designer.id} designer={designer} />
            ))}
          </div>
        )}

        <Button
          variant="default"
          size="lg"
          className="mt-4 w-full gap-2"
          onClick={() => navigate("/designer")}
        >
          Noch mehr Designer:innen entdecken
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </section>
  );
}
