/**
 * Types mirroring the public tRPC procedures exposed by the LE BRIEF website
 * (repository aronaeasyoil-bot/LE-BRIEF, file server/routers.ts).
 * Only fields returned by the public endpoints are declared here.
 */

export type Language = 'fr' | 'en' | 'ar';

export interface Category {
  id: number;
  slug: string;
  nameFr: string;
  nameEn: string;
  nameAr: string;
  icon?: string | null;
  sortOrder: number;
}

export interface Article {
  id: number;
  titleFr?: string | null;
  titleEn?: string | null;
  titleAr?: string | null;
  excerptFr?: string | null;
  excerptEn?: string | null;
  excerptAr?: string | null;
  contentFr?: string | null;
  contentEn?: string | null;
  contentAr?: string | null;
  categoryId: number;
  imageUrl?: string;
  authorName?: string;
  sourceName?: string;
  sourceUrl?: string;
  tags?: string;
  metaDescription?: string;
  featured: boolean;
  published: boolean;
  /** Present on the production API (not yet in the public GitHub source). */
  isPremium?: boolean;
  lockedContent?: boolean;
  premiumAccess?: PremiumAccess | null;
  hasVideo?: boolean;
  videoUrl?: string | null;
  language: 'fr' | 'en' | 'ar' | 'all';
  publishedAt?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Magazine {
  id: number;
  titleFr: string;
  titleEn: string;
  titleAr: string;
  issueNumber: number;
  /** Proxy URL served by the website (/api/magazine-file/:id). */
  pdfUrl?: string;
  coverImageUrl?: string;
  isPremium: boolean;
  previewPageCount: number;
  priceFcfa: number;
  publishedAt: Date | string;
}

export interface MarketPrice {
  code: string;
  name: string;
  price: number;
  /** Daily change, in percent. */
  change: number;
  decimals: number;
  unit: string;
  sourceLabel?: string;
  sourceUrl?: string;
  /** ISO date of the last update stored by the website. */
  updatedAt?: string;
}

export interface EventItem {
  id: number;
  titleFr?: string | null;
  titleEn?: string | null;
  descriptionFr?: string | null;
  location?: string;
  eventDate?: Date | string | null;
  imageUrl?: string;
}

/** Returned by the production API with each article (reader accounts and subscriptions). */
export interface PremiumAccess {
  hasAccount?: boolean;
  hasActiveSubscription?: boolean;
  isAuthenticated?: boolean;
  monthlyPriceFcfa?: number;
  premiumStatus?: string;
  previewSentenceCount?: number;
  requiresLogin?: boolean;
  requiresSubscription?: boolean;
}
