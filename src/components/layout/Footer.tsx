import { Link } from "@/integrations/router/compat";

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <span className="text-sm font-bold text-primary-foreground">DF</span>
              </div>
              <span className="font-display text-lg font-bold">DesignerFinder</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Finde die richtige Designer:in für dein Projekt – schnell, einfach und verifiziert.
            </p>
          </div>

          {/* For Clients */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold">Für Kunden</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/designer" className="hover:text-foreground transition-colors">
                  Designer:innen finden
                </Link>
              </li>
              <li>
                <Link to="/merkliste" className="hover:text-foreground transition-colors">
                  Merkliste
                </Link>
              </li>
              <li>
                <Link to="/so-funktionierts" className="hover:text-foreground transition-colors">
                  So funktioniert's
                </Link>
              </li>
            </ul>
          </div>

          {/* For Designers */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold">Für Designer:innen</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/registrieren" className="hover:text-foreground transition-colors">
                  Profil erstellen
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-foreground transition-colors">
                  Anmelden
                </Link>
              </li>
              <li>
                <Link to="/warum-designerfinder" className="hover:text-foreground transition-colors">
                  Warum DesignerFinder?
                </Link>
              </li>
              <li>
                <Link to="/preise" className="hover:text-foreground transition-colors">
                  Preise
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold">Rechtliches</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/impressum" className="hover:text-foreground transition-colors">
                  Impressum
                </Link>
              </li>
              <li>
                <Link to="/datenschutz" className="hover:text-foreground transition-colors">
                  Datenschutz
                </Link>
              </li>
              <li>
                <Link to="/agb" className="hover:text-foreground transition-colors">
                  AGB
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t pt-6 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} DesignerFinder. Alle Rechte vorbehalten.</p>
        </div>
      </div>
    </footer>
  );
}
