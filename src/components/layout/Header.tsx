import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Menu, ChevronDown, User, LogOut, LayoutDashboard, Search, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { MARKETS, PROFESSIONS, type Market } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useUnreadContactRequests } from "@/hooks/useUnreadContactRequests";

export function Header() {
  const [market, setMarket] = useState<Market>("AT");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, profile, isDesigner, signOut, isLoading } = useAuth();
  const { count: favoritesCount } = useFavorites();
  const { unreadCount } = useUnreadContactRequests();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo + Navigation */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <span className="text-lg font-bold text-primary-foreground">DF</span>
            </div>
            <span className="font-display text-xl font-bold tracking-tight">DesignerFinder</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                  Designer finden
                  <ChevronDown className="h-3 w-3 opacity-50" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48 bg-popover">
                <DropdownMenuItem asChild>
                  <Link to="/designer" className="cursor-pointer">
                    Alle Designer
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {PROFESSIONS.map((p) => (
                  <DropdownMenuItem key={p.id} asChild>
                    <Link to={`/designer?profession=${p.id}`} className="cursor-pointer">
                      {p.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Link
              to="/warum-designerfinder"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              So funktioniert's
            </Link>
          </nav>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <Link to="/suche" className="hidden sm:block">
            <Button variant="ghost" size="icon">
              <Search className="h-5 w-5" />
            </Button>
          </Link>

          {/* Market Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="hidden sm:flex gap-1">
                <span className="text-sm">🇦🇹</span>
                <span className="text-sm font-medium">AT</span>
                <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-popover">
              <DropdownMenuItem className="cursor-pointer bg-accent">
                <span className="mr-2">🇦🇹</span>
                Österreich
              </DropdownMenuItem>
              <DropdownMenuItem disabled className="flex flex-col items-start gap-0.5 opacity-50 cursor-not-allowed">
                <div className="flex items-center">
                  <span className="mr-2 grayscale">🇩🇪</span>
                  Deutschland
                </div>
                <span className="text-[10px] text-muted-foreground ml-6">Bald verfügbar</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Favorites */}
          <Link to="/merkliste">
            <Button variant="ghost" size="icon" className="relative">
              <Heart className="h-5 w-5" />
              {favoritesCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {favoritesCount > 99 ? "99+" : favoritesCount}
                </span>
              )}
            </Button>
          </Link>

          {/* Unread Contact Requests - hidden on mobile, shown in sheet menu instead */}
          {user && isDesigner && unreadCount > 0 && (
            <Link to="/dashboard/anfragen" className="hidden sm:block">
              <Button variant="ghost" size="icon" className="relative">
                <Mail className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              </Button>
            </Link>
          )}

          {/* Auth Section */}
          {!isLoading && (
            <>
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={profile?.avatar_url || undefined} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          {getInitials(profile?.full_name)}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-medium">{profile?.full_name || "Benutzer"}</p>
                      <p className="text-xs text-muted-foreground">{profile?.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    {isDesigner && (
                      <DropdownMenuItem asChild>
                        <Link to="/dashboard" className="cursor-pointer">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          Dashboard
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link to="/dashboard/profil" className="cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        Profil bearbeiten
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="cursor-pointer text-destructive focus:text-destructive"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Abmelden
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link to="/login">
                    <Button variant="ghost" size="sm">
                      Anmelden
                    </Button>
                  </Link>
                  <Link to="/registrieren">
                    <Button size="sm">Als Designer:in eintragen</Button>
                  </Link>
                </div>
              )}
            </>
          )}

          {/* Mobile Menu Toggle */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Menu as Sheet Overlay */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="right" className="w-[300px] sm:w-[350px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-left">Menü</SheetTitle>
          </SheetHeader>
          <nav className="flex flex-col gap-2 mt-6">
            <Link
              to="/suche"
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent flex items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Search className="h-4 w-4" />
              Suche
            </Link>
            <Link
              to="/designer"
              className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-accent"
              onClick={() => setMobileMenuOpen(false)}
            >
              Alle Designer
            </Link>
            {PROFESSIONS.map((p) => (
              <Link
                key={p.id}
                to={`/designer?profession=${p.id}`}
                className="rounded-md px-3 py-2 pl-6 text-sm font-medium hover:bg-accent"
                onClick={() => setMobileMenuOpen(false)}
              >
                {p.label}
              </Link>
            ))}
            <Link
              to="/warum-designerfinder"
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
              onClick={() => setMobileMenuOpen(false)}
            >
              Warum DesignerFinder
            </Link>
            <hr className="my-2" />
            {user ? (
              <>
                {isDesigner && (
                  <Link
                    to="/dashboard"
                    className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                )}
                {isDesigner && unreadCount > 0 && (
                  <Link
                    to="/dashboard/anfragen"
                    className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent flex items-center gap-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Kontaktanfragen
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-md px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 text-left"
                >
                  Abmelden
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 px-3">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full" size="sm">
                    Anmelden
                  </Button>
                </Link>
                <Link to="/registrieren" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full" size="sm">
                    Beitreten
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
