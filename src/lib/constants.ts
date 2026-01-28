// Designer profession types and constants
export type Profession = 
  | 'grafikdesign'
  | 'webdesign'
  | 'animation'
  | 'illustration'
  | 'fotografie'
  | 'videografie'
  | '3d-artist';

export type BudgetLevel = '€' | '€€' | '€€€';

export type Market = 'AT' | 'DE';

export interface ProfessionInfo {
  id: Profession;
  label: string;
  description: string;
  icon: string;
}

export const PROFESSIONS: ProfessionInfo[] = [
  {
    id: 'grafikdesign',
    label: 'Grafikdesign',
    description: 'Logos, Branding, Print',
    icon: '🎨',
  },
  {
    id: 'webdesign',
    label: 'Webdesign',
    description: 'Websites, UI/UX, Apps',
    icon: '💻',
  },
  {
    id: 'animation',
    label: 'Animation',
    description: 'Motion Graphics, 2D/3D',
    icon: '🎬',
  },
  {
    id: 'illustration',
    label: 'Illustration',
    description: 'Digitale & traditionelle Kunst',
    icon: '✏️',
  },
  {
    id: 'fotografie',
    label: 'Fotografie',
    description: 'Portrait, Produkt, Events',
    icon: '📷',
  },
  {
    id: 'videografie',
    label: 'Videografie',
    description: 'Filme, Werbespots, Doku',
    icon: '🎥',
  },
  {
    id: '3d-artist',
    label: '3D Artist',
    description: 'Modelling, Rendering, VFX',
    icon: '🧊',
  },
];

export const BUDGET_LEVELS: { value: BudgetLevel; label: string; description: string }[] = [
  { value: '€', label: '€', description: 'Einsteiger-Budget' },
  { value: '€€', label: '€€', description: 'Standard-Budget' },
  { value: '€€€', label: '€€€', description: 'Premium-Budget' },
];

export const MARKETS: { value: Market; label: string }[] = [
  { value: 'AT', label: 'Österreich' },
  { value: 'DE', label: 'Deutschland' },
];

export const BUNDESLAENDER_AT = [
  'Wien',
  'Niederösterreich',
  'Oberösterreich',
  'Steiermark',
  'Tirol',
  'Kärnten',
  'Salzburg',
  'Vorarlberg',
  'Burgenland',
];

export const BUNDESLAENDER_DE = [
  'Baden-Württemberg',
  'Bayern',
  'Berlin',
  'Brandenburg',
  'Bremen',
  'Hamburg',
  'Hessen',
  'Mecklenburg-Vorpommern',
  'Niedersachsen',
  'Nordrhein-Westfalen',
  'Rheinland-Pfalz',
  'Saarland',
  'Sachsen',
  'Sachsen-Anhalt',
  'Schleswig-Holstein',
  'Thüringen',
];

export const INDUSTRIES = [
  'Events',
  'Finanzen & Recht',
  'Gesundheit',
  'Handel',
  'Handwerk',
  'Immobilien',
  'IT & Tech',
  'Kunst & Kultur',
  'Lifestyle',
  'Medien',
  'Non-Profit',
  'Startups',
  'Tourismus',
];
