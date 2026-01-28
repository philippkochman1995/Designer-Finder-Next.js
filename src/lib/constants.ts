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
  'Kunst & Kultur',
  'Mode',
  'Soziales',
  'Technologie',
  'Tourismus & Gastronomie',
  'Umwelt',
];

// Designer type for dummy data
export interface Designer {
  id: string;
  name: string;
  profession: Profession;
  budget: BudgetLevel;
  yearsExperience: string;
  tagline: string;
  street: string;
  bundesland: string;
  isVerified: boolean;
  isAwardWinner: boolean;
  isStudent: boolean;
  portfolioImages: string[];
  isFavorite?: boolean;
}

// Dummy designers data
export const DUMMY_DESIGNERS: Designer[] = [
  {
    id: '1',
    name: 'Felix Schneider',
    profession: 'webdesign',
    budget: '€€',
    yearsExperience: '5+',
    tagline: 'Kreative Lösungen für Marken mit Haltung.',
    street: 'Bahnhofstraße 42',
    bundesland: 'Tirol',
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: ['/placeholder.svg', '/placeholder.svg', '/placeholder.svg'],
  },
  {
    id: '2',
    name: 'Lena Gruber',
    profession: 'webdesign',
    budget: '€€',
    yearsExperience: '10+',
    tagline: 'Design mit Konzept und Seele.',
    street: 'Marktgasse 26',
    bundesland: 'Oberösterreich',
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: ['/placeholder.svg', '/placeholder.svg'],
  },
  {
    id: '3',
    name: 'David Gruber',
    profession: 'grafikdesign',
    budget: '€',
    yearsExperience: '10+',
    tagline: 'Kreative Lösungen für Marken mit Haltung.',
    street: 'Bahnhofstraße 33',
    bundesland: 'Salzburg',
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: ['/placeholder.svg', '/placeholder.svg', '/placeholder.svg'],
  },
  {
    id: '4',
    name: 'Tobias Klein',
    profession: 'grafikdesign',
    budget: '€',
    yearsExperience: '5+',
    tagline: 'Design mit Konzept und Seele.',
    street: 'Landstraße 29',
    bundesland: 'Kärnten',
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: [],
  },
  {
    id: '5',
    name: 'Anna Huber',
    profession: 'illustration',
    budget: '€€€',
    yearsExperience: '8+',
    tagline: 'Einzigartige Illustrationen mit Charakter.',
    street: 'Hauptstraße 15',
    bundesland: 'Wien',
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: ['/placeholder.svg', '/placeholder.svg'],
  },
  {
    id: '6',
    name: 'Katharina Egger',
    profession: 'grafikdesign',
    budget: '€€€',
    yearsExperience: '5+',
    tagline: 'Kreative Lösungen für Marken mit Haltung.',
    street: 'Ringstraße 18',
    bundesland: 'Oberösterreich',
    isVerified: false,
    isAwardWinner: false,
    isStudent: true,
    portfolioImages: [],
  },
  {
    id: '7',
    name: 'Michael Weber',
    profession: 'fotografie',
    budget: '€€',
    yearsExperience: '15+',
    tagline: 'Momente einfangen, Geschichten erzählen.',
    street: 'Seestraße 8',
    bundesland: 'Kärnten',
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: ['/placeholder.svg', '/placeholder.svg', '/placeholder.svg'],
  },
  {
    id: '8',
    name: 'Sophie Mayer',
    profession: 'animation',
    budget: '€€€',
    yearsExperience: '7+',
    tagline: 'Bewegte Bilder, die bewegen.',
    street: 'Kirchgasse 22',
    bundesland: 'Steiermark',
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: ['/placeholder.svg'],
  },
  {
    id: '9',
    name: 'Jonas Fischer',
    profession: '3d-artist',
    budget: '€€',
    yearsExperience: '4+',
    tagline: 'Virtuelle Welten zum Greifen nah.',
    street: 'Bergweg 11',
    bundesland: 'Vorarlberg',
    isVerified: true,
    isAwardWinner: false,
    isStudent: true,
    portfolioImages: ['/placeholder.svg', '/placeholder.svg'],
  },
  {
    id: '10',
    name: 'Lisa Bauer',
    profession: 'videografie',
    budget: '€€€',
    yearsExperience: '12+',
    tagline: 'Filme, die Marken zum Leben erwecken.',
    street: 'Filmstraße 5',
    bundesland: 'Wien',
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: ['/placeholder.svg', '/placeholder.svg', '/placeholder.svg'],
  },
  {
    id: '11',
    name: 'Markus Hofer',
    profession: 'webdesign',
    budget: '€',
    yearsExperience: '3+',
    tagline: 'Moderne Websites für moderne Unternehmen.',
    street: 'Neugasse 44',
    bundesland: 'Niederösterreich',
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: ['/placeholder.svg'],
  },
  {
    id: '12',
    name: 'Eva Steiner',
    profession: 'grafikdesign',
    budget: '€€',
    yearsExperience: '6+',
    tagline: 'Branding mit Persönlichkeit.',
    street: 'Designerweg 7',
    bundesland: 'Salzburg',
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: ['/placeholder.svg', '/placeholder.svg'],
  },
  {
    id: '13',
    name: 'Thomas Berger',
    profession: 'fotografie',
    budget: '€',
    yearsExperience: '2+',
    tagline: 'Authentische Fotografie für authentische Marken.',
    street: 'Fotoallee 19',
    bundesland: 'Burgenland',
    isVerified: false,
    isAwardWinner: false,
    isStudent: true,
    portfolioImages: ['/placeholder.svg'],
  },
  {
    id: '14',
    name: 'Julia Wimmer',
    profession: 'illustration',
    budget: '€€',
    yearsExperience: '9+',
    tagline: 'Geschichten in Bildern erzählen.',
    street: 'Kunstgasse 31',
    bundesland: 'Tirol',
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: ['/placeholder.svg', '/placeholder.svg', '/placeholder.svg'],
  },
  {
    id: '15',
    name: 'Stefan Pichler',
    profession: 'animation',
    budget: '€€',
    yearsExperience: '5+',
    tagline: 'Motion Design mit Wow-Effekt.',
    street: 'Animationsstraße 12',
    bundesland: 'Wien',
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: ['/placeholder.svg', '/placeholder.svg'],
  },
  {
    id: '16',
    name: 'Maria Lechner',
    profession: 'videografie',
    budget: '€',
    yearsExperience: '4+',
    tagline: 'Videokunst für jeden Anlass.',
    street: 'Filmweg 28',
    bundesland: 'Steiermark',
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: ['/placeholder.svg'],
  },
];
