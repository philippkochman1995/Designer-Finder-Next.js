import type { Database } from '@/integrations/supabase/types';

export type MembershipTier = Database['public']['Enums']['membership_tier_type'];

export interface TierConfig {
  name: string;
  displayName: string;
  price: number;
  priceId: string | null;
  productId: string | null;
  features: {
    professions: number;
    portfolioImages: number;
    preferredRanking: boolean;
    showAwards: boolean;
    multipleLocations: boolean;
    industryMatch: boolean;
    internationalMarket: boolean;
  };
}

export const TIER_CONFIG: Record<MembershipTier, TierConfig> = {
  free: {
    name: 'free',
    displayName: 'Free',
    price: 0,
    priceId: null,
    productId: null,
    features: {
      professions: 1,
      portfolioImages: 5,
      preferredRanking: false,
      showAwards: false,
      multipleLocations: false,
      industryMatch: false,
      internationalMarket: false,
    },
  },
  plus: {
    name: 'plus',
    displayName: 'Plus',
    price: 24,
    priceId: 'price_1Sx7ijLB6VClE9vCMzxndP32',
    productId: 'prod_TuxeYTLUMaUh67',
    features: {
      professions: 1,
      portfolioImages: 7,
      preferredRanking: true,
      showAwards: true,
      multipleLocations: false,
      industryMatch: false,
      internationalMarket: false,
    },
  },
  studio: {
    name: 'studio',
    displayName: 'Studio',
    price: 44,
    priceId: 'price_1Sx7jOLB6VClE9vCI1fg747B',
    productId: 'prod_TuxeSndH5K7IwH',
    features: {
      professions: 3,
      portfolioImages: 10,
      preferredRanking: true,
      showAwards: true,
      multipleLocations: true,
      industryMatch: true,
      internationalMarket: true,
    },
  },
  agency: {
    name: 'agency',
    displayName: 'Agency',
    price: 110,
    priceId: 'price_1Sx7jmLB6VClE9vCyXgFwcJF',
    productId: 'prod_TuxfcqG2JzEJr4',
    features: {
      professions: 5,
      portfolioImages: 15,
      preferredRanking: true,
      showAwards: true,
      multipleLocations: true,
      industryMatch: true,
      internationalMarket: true,
    },
  },
};

export function getTierConfig(tier: MembershipTier): TierConfig {
  return TIER_CONFIG[tier];
}

export function getPortfolioLimit(tier: MembershipTier): number {
  return TIER_CONFIG[tier].features.portfolioImages;
}

export function canShowAwards(tier: MembershipTier): boolean {
  return TIER_CONFIG[tier].features.showAwards;
}

export function hasPreferredRanking(tier: MembershipTier): boolean {
  return TIER_CONFIG[tier].features.preferredRanking;
}

export function getTierFromProductId(productId: string): MembershipTier {
  for (const [tier, config] of Object.entries(TIER_CONFIG)) {
    if (config.productId === productId) {
      return tier as MembershipTier;
    }
  }
  return 'free';
}

export const TIER_ORDER: MembershipTier[] = ['free', 'plus', 'studio', 'agency'];

export function compareTiers(a: MembershipTier, b: MembershipTier): number {
  return TIER_ORDER.indexOf(a) - TIER_ORDER.indexOf(b);
}
