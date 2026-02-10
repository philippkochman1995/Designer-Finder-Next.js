// Designer profession types and constants
export type Profession =
  | "grafikdesign"
  | "webdesign"
  | "animation"
  | "illustration"
  | "fotografie"
  | "videografie"
  | "3d-artist";

export type BudgetLevel = "€" | "€€" | "€€€";

export type Market = "AT" | "DE";

export interface ProfessionInfo {
  id: Profession;
  label: string;
  description: string;
  icon: string;
}

export const PROFESSIONS: ProfessionInfo[] = [
  {
    id: "grafikdesign",
    label: "Grafikdesign",
    description: "Logos, Branding, Print",
    icon: "🎨",
  },
  {
    id: "webdesign",
    label: "Webdesign",
    description: "Websites, UI/UX, Apps",
    icon: "💻",
  },
  {
    id: "animation",
    label: "Animation",
    description: "Motion Graphics, 2D/3D",
    icon: "🎬",
  },
  {
    id: "illustration",
    label: "Illustration",
    description: "Digitale & traditionelle Kunst",
    icon: "✏️",
  },
  {
    id: "fotografie",
    label: "Fotografie",
    description: "Portrait, Produkt, Events",
    icon: "📷",
  },
  {
    id: "videografie",
    label: "Videografie",
    description: "Filme, Werbespots, Doku",
    icon: "🎥",
  },
  {
    id: "3d-artist",
    label: "3D Artist",
    description: "Modelling, Rendering, VFX",
    icon: "🧊",
  },
];

export const BUDGET_LEVELS: { value: BudgetLevel; label: string; description: string }[] = [
  { value: "€", label: "€", description: "Einsteiger-Budget" },
  { value: "€€", label: "€€", description: "Standard-Budget" },
  { value: "€€€", label: "€€€", description: "Premium-Budget" },
];

export const MARKETS: { value: Market; label: string }[] = [
  { value: "AT", label: "Österreich" },
  { value: "DE", label: "Deutschland" },
];

export const BUNDESLAENDER_AT = [
  "Wien",
  "Burgenland",
  "Niederösterreich",
  "Oberösterreich",
  "Steiermark",
  "Tirol",
  "Kärnten",
  "Salzburg",
  "Vorarlberg",
];

export const BUNDESLAENDER_DE = [
  "Baden-Württemberg",
  "Bayern",
  "Berlin",
  "Brandenburg",
  "Bremen",
  "Hamburg",
  "Hessen",
  "Mecklenburg-Vorpommern",
  "Niedersachsen",
  "Nordrhein-Westfalen",
  "Rheinland-Pfalz",
  "Saarland",
  "Sachsen",
  "Sachsen-Anhalt",
  "Schleswig-Holstein",
  "Thüringen",
];

// Industry type matching the database enum
export type IndustryType =
  | "events"
  | "finanzen_recht"
  | "gesundheit"
  | "handel"
  | "handwerk"
  | "immobilien"
  | "kunst_kultur"
  | "mode"
  | "soziales"
  | "technologie"
  | "tourismus_gastronomie"
  | "umwelt";

export interface IndustryInfo {
  id: IndustryType;
  label: string;
}

export const INDUSTRIES: IndustryInfo[] = [
  { id: "events", label: "Events" },
  { id: "finanzen_recht", label: "Finanzen & Recht" },
  { id: "gesundheit", label: "Gesundheit" },
  { id: "handel", label: "Handel" },
  { id: "handwerk", label: "Handwerk" },
  { id: "immobilien", label: "Immobilien" },
  { id: "kunst_kultur", label: "Kunst & Kultur" },
  { id: "mode", label: "Mode" },
  { id: "soziales", label: "Soziales" },
  { id: "technologie", label: "Technologie" },
  { id: "tourismus_gastronomie", label: "Tourismus & Gastronomie" },
  { id: "umwelt", label: "Umwelt" },
];

// Helper function to get industry label from DB enum
export const getIndustryLabel = (id: IndustryType): string => {
  return INDUSTRIES.find((i) => i.id === id)?.label || id;
};

// Helper function to get industry ID from label
export const getIndustryId = (label: string): IndustryType | undefined => {
  return INDUSTRIES.find((i) => i.label === label)?.id;
};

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
    id: "1",
    name: "Felix Schneider",
    profession: "webdesign",
    budget: "€€",
    yearsExperience: "5+",
    tagline: "Kreative Lösungen für Marken mit Haltung.",
    street: "Bahnhofstraße 42",
    bundesland: "Tirol",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1547658719-da2b51169166?w=800",
      "https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800",
    ],
  },
  {
    id: "2",
    name: "Lena Gruber",
    profession: "webdesign",
    budget: "€€",
    yearsExperience: "10+",
    tagline: "Design mit Konzept und Seele.",
    street: "Marktgasse 26",
    bundesland: "Oberösterreich",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800",
      "https://images.unsplash.com/photo-1517292987719-0369a794ec0f?w=800",
    ],
  },
  {
    id: "3",
    name: "David Gruber",
    profession: "grafikdesign",
    budget: "€",
    yearsExperience: "10+",
    tagline: "Kreative Lösungen für Marken mit Haltung.",
    street: "Bahnhofstraße 33",
    bundesland: "Salzburg",
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800",
      "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800",
      "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=800",
    ],
  },
  {
    id: "4",
    name: "Tobias Klein",
    profession: "grafikdesign",
    budget: "€",
    yearsExperience: "5+",
    tagline: "Design mit Konzept und Seele.",
    street: "Landstraße 29",
    bundesland: "Kärnten",
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: [],
  },
  {
    id: "5",
    name: "Anna Huber",
    profession: "illustration",
    budget: "€€€",
    yearsExperience: "8+",
    tagline: "Einzigartige Illustrationen mit Charakter.",
    street: "Hauptstraße 15",
    bundesland: "Wien",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",
      "https://images.unsplash.com/photo-1578926288207-a90a5366759d?w=800",
    ],
  },
  {
    id: "6",
    name: "Katharina Egger",
    profession: "grafikdesign",
    budget: "€€€",
    yearsExperience: "5+",
    tagline: "Kreative Lösungen für Marken mit Haltung.",
    street: "Ringstraße 18",
    bundesland: "Oberösterreich",
    isVerified: false,
    isAwardWinner: false,
    isStudent: true,
    portfolioImages: [],
  },
  {
    id: "7",
    name: "Michael Weber",
    profession: "fotografie",
    budget: "€€",
    yearsExperience: "15+",
    tagline: "Momente einfangen, Geschichten erzählen.",
    street: "Seestraße 8",
    bundesland: "Kärnten",
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1554048612-b6a482bc67e5?w=800",
      "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800",
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
    ],
  },
  {
    id: "8",
    name: "Sophie Mayer",
    profession: "animation",
    budget: "€€€",
    yearsExperience: "7+",
    tagline: "Bewegte Bilder, die bewegen.",
    street: "Kirchgasse 22",
    bundesland: "Steiermark",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800",
      "https://images.unsplash.com/photo-1616499370260-485b3e5ed653?w=800",
    ],
  },
  {
    id: "9",
    name: "Jonas Fischer",
    profession: "3d-artist",
    budget: "€€",
    yearsExperience: "4+",
    tagline: "Virtuelle Welten zum Greifen nah.",
    street: "Bergweg 11",
    bundesland: "Vorarlberg",
    isVerified: true,
    isAwardWinner: false,
    isStudent: true,
    portfolioImages: [
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
    ],
  },
  {
    id: "10",
    name: "Lisa Bauer",
    profession: "videografie",
    budget: "€€€",
    yearsExperience: "12+",
    tagline: "Filme, die Marken zum Leben erwecken.",
    street: "Filmstraße 5",
    bundesland: "Wien",
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800",
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800",
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800",
    ],
  },
  {
    id: "11",
    name: "Markus Hofer",
    profession: "webdesign",
    budget: "€",
    yearsExperience: "3+",
    tagline: "Moderne Websites für moderne Unternehmen.",
    street: "Neugasse 44",
    bundesland: "Niederösterreich",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: ["https://images.unsplash.com/photo-1481487196290-c152afe65b55?w=800"],
  },
  {
    id: "12",
    name: "Eva Steiner",
    profession: "grafikdesign",
    budget: "€€",
    yearsExperience: "6+",
    tagline: "Branding mit Persönlichkeit.",
    street: "Designerweg 7",
    bundesland: "Salzburg",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1609921212029-bb5a28e60960?w=800",
      "https://images.unsplash.com/photo-1636955840493-f43a02bfa064?w=800",
    ],
  },
  {
    id: "13",
    name: "Thomas Berger",
    profession: "fotografie",
    budget: "€",
    yearsExperience: "2+",
    tagline: "Authentische Fotografie für authentische Marken.",
    street: "Fotoallee 19",
    bundesland: "Burgenland",
    isVerified: false,
    isAwardWinner: false,
    isStudent: true,
    portfolioImages: ["https://images.unsplash.com/photo-1606567595334-d39972c85dfd?w=800"],
  },
  {
    id: "14",
    name: "Julia Wimmer",
    profession: "illustration",
    budget: "€€",
    yearsExperience: "9+",
    tagline: "Geschichten in Bildern erzählen.",
    street: "Kunstgasse 31",
    bundesland: "Tirol",
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1569172122301-bc5008bc09c5?w=800",
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800",
      "https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800",
    ],
  },
  {
    id: "15",
    name: "Stefan Pichler",
    profession: "animation",
    budget: "€€",
    yearsExperience: "5+",
    tagline: "Motion Design mit Wow-Effekt.",
    street: "Animationsstraße 12",
    bundesland: "Wien",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=800",
      "https://images.unsplash.com/photo-1626379961798-54f819ee896a?w=800",
    ],
  },
  {
    id: "16",
    name: "Maria Lechner",
    profession: "videografie",
    budget: "€",
    yearsExperience: "4+",
    tagline: "Videokunst für jeden Anlass.",
    street: "Filmweg 28",
    bundesland: "Steiermark",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: ["https://images.unsplash.com/photo-1579187707643-35646d22b596?w=800"],
  },
  {
    id: "17",
    name: "Clara Winkler",
    profession: "webdesign",
    budget: "€€€",
    yearsExperience: "8+",
    tagline: "Digitale Erlebnisse, die begeistern.",
    street: "Mozartstraße 14",
    bundesland: "Wien",
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
      "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?w=800",
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800",
    ],
  },
  {
    id: "18",
    name: "Patrick Moser",
    profession: "fotografie",
    budget: "€€",
    yearsExperience: "6+",
    tagline: "Bilder, die Emotionen wecken.",
    street: "Sonnenweg 9",
    bundesland: "Tirol",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1471341971476-ae15ff5dd4ea?w=800",
      "https://images.unsplash.com/photo-1500051638674-ff996a0ec29e?w=800",
    ],
  },
  {
    id: "19",
    name: "Nina Reiter",
    profession: "grafikdesign",
    budget: "€€",
    yearsExperience: "4+",
    tagline: "Visuell stark, konzeptionell klar.",
    street: "Blumenstraße 21",
    bundesland: "Steiermark",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800",
      "https://images.unsplash.com/photo-1626785774625-ddcddc3445e9?w=800",
      "https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=800",
    ],
  },
  {
    id: "20",
    name: "Lukas Haas",
    profession: "3d-artist",
    budget: "€€€",
    yearsExperience: "7+",
    tagline: "3D-Welten mit Wow-Faktor.",
    street: "Industriestraße 5",
    bundesland: "Oberösterreich",
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=800",
      "https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=800",
    ],
  },
  {
    id: "21",
    name: "Sarah Eder",
    profession: "illustration",
    budget: "€",
    yearsExperience: "3+",
    tagline: "Handgezeichnet mit Herz und Verstand.",
    street: "Waldgasse 17",
    bundesland: "Salzburg",
    isVerified: true,
    isAwardWinner: false,
    isStudent: true,
    portfolioImages: [
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800",
      "https://images.unsplash.com/photo-1560421683-6856ea585c78?w=800",
    ],
  },
  {
    id: "22",
    name: "Alexander Wolf",
    profession: "videografie",
    budget: "€€",
    yearsExperience: "10+",
    tagline: "Deine Geschichte, cineastisch erzählt.",
    street: "Studioweg 3",
    bundesland: "Wien",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800",
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800",
      "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800",
    ],
  },
  {
    id: "23",
    name: "Hannah Braun",
    profession: "animation",
    budget: "€",
    yearsExperience: "2+",
    tagline: "Frische Animationen, junge Perspektive.",
    street: "Kreativplatz 8",
    bundesland: "Kärnten",
    isVerified: false,
    isAwardWinner: false,
    isStudent: true,
    portfolioImages: [
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800",
      "https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=800",
    ],
  },
  {
    id: "24",
    name: "Daniel Kern",
    profession: "webdesign",
    budget: "€€",
    yearsExperience: "6+",
    tagline: "Nutzerfreundlich. Pixel-perfekt.",
    street: "Technikstraße 11",
    bundesland: "Niederösterreich",
    isVerified: true,
    isAwardWinner: false,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800",
      "https://images.unsplash.com/photo-1547658719-da2b51169166?w=800",
    ],
  },
  {
    id: "25",
    name: "Verena Stadler",
    profession: "fotografie",
    budget: "€€€",
    yearsExperience: "12+",
    tagline: "Premium-Fotografie für Premium-Marken.",
    street: "Ateliergasse 6",
    bundesland: "Vorarlberg",
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1554048612-b6a482bc67e5?w=800",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
    ],
  },
  {
    id: "26",
    name: "Maximilian Fuchs",
    profession: "grafikdesign",
    budget: "€€€",
    yearsExperience: "15+",
    tagline: "Markenidentität auf höchstem Niveau.",
    street: "Designerstraße 20",
    bundesland: "Wien",
    isVerified: true,
    isAwardWinner: true,
    isStudent: false,
    portfolioImages: [
      "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800",
      "https://images.unsplash.com/photo-1609921212029-bb5a28e60960?w=800",
      "https://images.unsplash.com/photo-1636955840493-f43a02bfa064?w=800",
    ],
  },
];
