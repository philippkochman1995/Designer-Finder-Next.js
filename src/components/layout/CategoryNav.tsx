import { Link, useSearchParams } from '@/integrations/router/compat';
import { PROFESSIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function CategoryNav() {
  const [searchParams] = useSearchParams();
  const activeProfession = searchParams.get('profession');

  const categories = [
    { id: null, label: 'Alle Designer:innen', href: '/designer' },
    ...PROFESSIONS.map(p => ({
      id: p.id,
      label: p.label,
      href: `/designer?profession=${p.id}`
    }))
  ];

  return (
    <nav className="border-b bg-background">
      <div className="container">
        <div className="flex gap-6 overflow-x-auto scrollbar-hide py-3">
          {categories.map((cat) => (
            <Link
              key={cat.id || 'all'}
              to={cat.href}
              className={cn(
                "whitespace-nowrap text-sm font-medium transition-colors",
                activeProfession === cat.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
