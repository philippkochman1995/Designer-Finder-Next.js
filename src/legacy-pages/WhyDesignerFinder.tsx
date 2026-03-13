"use client";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEO } from "@/components/SEO";
import { Search, Filter, Award, Users, Heart, ArrowRight, Sparkles, Globe, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/integrations/router/compat";

const steps = [
  {
    icon: Search,
    title: "Profession wählen",
    description:
      "Ob Grafikdesign, Webdesign, Fotografie oder Animation – wähle die Disziplin, die du für dein Projekt brauchst.",
  },
  {
    icon: Filter,
    title: "Nach Budget, Branche & Ort filtern",
    description:
      "Finde Designer:innen, die zu deinem Budget passen, in deiner Nähe arbeiten und bereits Erfahrung in deiner Branche haben.",
  },
  {
    icon: Eye,
    title: "Profile vergleichen",
    description:
      "Sieh dir Portfolios, Erfahrung und Spezialisierungen an. Speichere Favoriten auf deiner Merkliste und teile sie mit deinem Team.",
  },
  {
    icon: Users,
    title: "Direkt Kontakt aufnehmen",
    description: "Schreibe Designer:innen direkt über ihr Profil an – ohne Umwege, ohne Vermittlungsgebühren.",
  },
];

const features = [
  {
    icon: Globe,
    title: "100 % Österreich-Fokus",
    description:
      "Alle Designer:innen auf DesignerFinder arbeiten in Österreich. Du findest lokale Kreative in jedem Bundesland – von Wien bis Vorarlberg.",
  },
  {
    icon: Filter,
    title: "Branchenerfahrung auf einen Blick",
    description:
      "Jedes Portfolio-Bild ist einer Branche zugeordnet. So siehst du sofort, wer bereits Projekte in deiner Branche umgesetzt hat.",
  },
  {
    icon: Award,
    title: "Preisgekrönte Designer finden",
    description:
      "Mit einem Klick filterst du nach ausgezeichneten Designer:innen und siehst, wer bereits Awards gewonnen hat.",
  },
  {
    icon: Users,
    title: "Studierende entdecken",
    description:
      "Du suchst frische Ideen oder hast ein kleineres Budget? Filtere gezielt nach talentierten Studierenden.",
  },
  {
    icon: Heart,
    title: "Merkliste & Teilen",
    description: "Speichere deine Favoriten und teile die Liste per Link mit Kolleg:innen oder Entscheider:innen.",
  },
  {
    icon: Sparkles,
    title: "Komplett kostenlos",
    description:
      "Die Nutzung von DesignerFinder ist für Kunden vollständig kostenlos – ohne Account, ohne Einschränkungen.",
  },
];

export default function WhyDesignerFinder() {
  return (
    <>
      <SEO
        title="Warum DesignerFinder – Finde die richtige Designer:in in Österreich"
        description="Finde schnell und kostenlos die passende Designer:in für dein Projekt. Filtere nach Profession, Budget und Branchenerfahrung – 100 % Österreich-Fokus."
      />
      <Header />
      <main className="min-h-screen">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary/5 to-background py-16 md:py-24">
          <div className="container max-w-3xl text-center">
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Finde die richtige <span className="text-primary">Designer:in</span> für dein Projekt in deiner Nähe
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Schnell, kostenlos und verifiziert – DesignerFinder zeigt dir Kreative aus ganz Österreich, die genau zu
              deinem Projekt passen.
            </p>
            <Button asChild size="lg" className="mt-8 gap-2">
              <Link to="/designer">
                Designer:innen entdecken
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        {/* So funktioniert's */}
        <section className="py-16 md:py-24">
          <div className="container max-w-5xl">
            <h2 className="text-center font-display text-2xl font-bold md:text-3xl">
              In 4 Schritten zur richtigen Designer:in
            </h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, i) => (
                <Card key={step.title} className="relative border-0 bg-muted/40 p-6">
                  <span className="absolute -top-3 left-4 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <step.icon className="mb-4 h-8 w-8 text-primary" />
                  <h3 className="font-display text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="bg-muted/20 py-16 md:py-24">
          <div className="container max-w-5xl">
            <h2 className="text-center font-display text-2xl font-bold md:text-3xl">Warum DesignerFinder?</h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
              Wir machen die Suche nach der passenden Designer:in so einfach wie möglich – mit smarten Filtern und einem
              klaren Fokus auf Österreich.
            </p>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <Card key={feature.title} className="border bg-card p-6">
                  <feature.icon className="mb-4 h-8 w-8 text-primary" />
                  <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Ausblick */}
        <section className="py-16 md:py-24">
          <div className="container max-w-3xl text-center">
            <Sparkles className="mx-auto mb-4 h-10 w-10 text-primary" />
            <h2 className="font-display text-2xl font-bold md:text-3xl">Wir bauen DesignerFinder für dich weiter</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Aktuell brauchst du keinen Account, um Designer:innen zu finden und zu kontaktieren. In Zukunft kommen weitere
              Features wie Projekt-Matching und mehr – bleib gespannt!
            </p>
            <Button asChild size="lg" variant="outline" className="mt-8 gap-2">
              <Link to="/designer">
                Jetzt Designer:innen finden
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
