import { Link } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  UserPlus, Eye, Shuffle, Crown, Star, BarChart3, 
  ArrowRight, CheckCircle2, Sparkles
} from 'lucide-react';

const steps = [
  {
    icon: UserPlus,
    title: 'Profil erstellen – kostenlos',
    description:
      'Registriere dich und erstelle dein Designer-Profil mit Portfolio, Bio und Kontaktdaten. Sobald alle Pflichtfelder ausgefüllt sind, wird dein Profil automatisch sichtbar.',
  },
  {
    icon: Eye,
    title: 'Von Kunden gefunden werden',
    description:
      'Kunden durchsuchen DesignerFinder nach Profession, Bundesland und Budget. Dein Profil erscheint in den Suchergebnissen – ganz ohne Bewerbung oder Pitching.',
  },
  {
    icon: Shuffle,
    title: 'Faire Reihenfolge durch Zufallsmischung',
    description:
      'Innerhalb jeder Gruppe wird die Reihenfolge bei jedem Besuch zufällig gemischt. Es gibt kein festes Ranking – alle Designer haben die gleiche Chance, gesehen zu werden.',
  },
  {
    icon: Crown,
    title: 'Mehr Sichtbarkeit durch Upgrade',
    description:
      'Mit einem bezahlten Plan (Plus, Studio oder Agency) wirst du bevorzugt angezeigt – dein Profil erscheint vor den Free-Accounts. Innerhalb der bezahlten Gruppe wird aber weiterhin zufällig gemischt.',
  },
];

const features = [
  'Kostenloses Basisprofil mit Portfolio',
  'Automatische Sichtbarkeit bei vollständigem Profil',
  'Faire Zufallsreihenfolge – kein Pay-to-Win',
  'Bezahlte Pläne für bevorzugte Platzierung',
  'Bis zu 15 Portfolio-Bilder (je nach Plan)',
  'Direkter Kontakt durch Kunden per Formular',
  'Statistiken zu Profilaufrufen und Klicks',
  'Verifizierung für Awards und Erfahrung',
];

export default function HowItWorks() {
  return (
    <>
      <SEO
        title="So funktioniert DesignerFinder – Für Designer"
        description="Erfahre, wie du als Designer auf DesignerFinder gefunden wirst. Kostenloses Profil, faire Reihenfolge und optionale Upgrades für mehr Sichtbarkeit."
      />
      <Header />
      <main>
        {/* Hero */}
        <section className="border-b bg-muted/30 py-16 md:py-24">
          <div className="container max-w-3xl text-center">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <Sparkles className="h-7 w-7 text-primary" />
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight md:text-5xl">
              So funktioniert DesignerFinder
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Werde als Designer gefunden – fair, transparent und ohne versteckte Kosten.
            </p>
          </div>
        </section>

        {/* Steps */}
        <section className="py-16 md:py-24">
          <div className="container max-w-4xl">
            <div className="grid gap-8 md:gap-12">
              {steps.map((step, i) => (
                <div key={i} className="flex gap-5 md:gap-8">
                  <div className="flex flex-col items-center">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <step.icon className="h-6 w-6" />
                    </div>
                    {i < steps.length - 1 && (
                      <div className="mt-3 h-full w-px bg-border" />
                    )}
                  </div>
                  <div className="pb-8">
                    <h2 className="font-display text-xl font-semibold">
                      <span className="mr-2 text-primary">Schritt {i + 1}.</span>
                      {step.title}
                    </h2>
                    <p className="mt-2 text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Key Features */}
        <section className="border-t bg-muted/30 py-16 md:py-24">
          <div className="container max-w-4xl">
            <div className="mb-10 flex items-center gap-3">
              <Star className="h-6 w-6 text-primary" />
              <h2 className="font-display text-2xl font-bold">
                Das bekommst du als Designer
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {features.map((f, i) => (
                <div key={i} className="flex items-start gap-3 rounded-lg border bg-card p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span className="text-sm">{f}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Hint */}
        <section className="py-16 md:py-24">
          <div className="container max-w-3xl text-center">
            <BarChart3 className="mx-auto mb-4 h-8 w-8 text-primary" />
            <h2 className="font-display text-2xl font-bold">
              Mehr erreichen mit einem Upgrade
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Free reicht für den Einstieg. Mit Plus, Studio oder Agency bekommst du
              bevorzugte Platzierung, mehr Portfolio-Bilder und zusätzliche Features.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/preise">
                <Button size="lg">
                  Preise & Pakete ansehen
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/registrieren">
                <Button variant="outline" size="lg">
                  Kostenlos starten
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
