import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Menu, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MARKETS, type Market } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface HeaderProps {
  favoritesCount?: number;
}

export function Header({ favoritesCount = 0 }: HeaderProps) {
  const [market, setMarket] = useState<Market>('AT');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <span className="text-lg font-bold text-primary-foreground">DF</span>
          </div>
          <span className="font-display text-xl font-bold tracking-tight">
            DesignerFinder
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link 
            to="/designer" 
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Designer finden
          </Link>
          <Link 
            to="/warum-designerfinder" 
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Warum DesignerFinder
          </Link>
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3">
          {/* Market Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="hidden sm:flex gap-1">
                <span className="text-sm">{market === 'AT' ? '🇦🇹' : '🇩🇪'}</span>
                <span className="text-sm font-medium">{market}</span>
                <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-popover">
              {MARKETS.map((m) => (
                <DropdownMenuItem
                  key={m.value}
                  onClick={() => setMarket(m.value)}
                  className={cn(
                    "cursor-pointer",
                    market === m.value && "bg-accent"
                  )}
                >
                  <span className="mr-2">{m.value === 'AT' ? '🇦🇹' : '🇩🇪'}</span>
                  {m.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Favorites */}
          <Link to="/merkliste">
            <Button variant="ghost" size="icon" className="relative">
              <Heart className="h-5 w-5" />
              {favoritesCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {favoritesCount > 99 ? '99+' : favoritesCount}
                </span>
              )}
            </Button>
          </Link>

          {/* Auth Buttons */}
          <div className="hidden sm:flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Anmelden
              </Button>
            </Link>
            <Link to="/registrieren">
              <Button size="sm">
                Beitreten
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t md:hidden">
          <nav className="container flex flex-col gap-2 py-4">
            <Link 
              to="/designer" 
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
              onClick={() => setMobileMenuOpen(false)}
            >
              Designer finden
            </Link>
            <Link 
              to="/warum-designerfinder" 
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
              onClick={() => setMobileMenuOpen(false)}
            >
              Warum DesignerFinder
            </Link>
            <hr className="my-2" />
            <div className="flex gap-2 px-3">
              <Link to="/login" className="flex-1">
                <Button variant="outline" className="w-full" size="sm">
                  Anmelden
                </Button>
              </Link>
              <Link to="/registrieren" className="flex-1">
                <Button className="w-full" size="sm">
                  Beitreten
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
