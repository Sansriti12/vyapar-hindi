export type CategorySlug =
  | "mukhya-samachar"
  | "udyog"
  | "corporate"
  | "company-news"
  | "commodity"
  | "textile"
  | "vyapar-textile"
  | "editorial"
  | "columns"
  | "budget";

export interface CategoryMeta {
  id: string;
  slug: CategorySlug;
  nameHi: string;
  nameEn: string;
  descriptionHi: string;
  showInNav?: boolean;
}

export interface ArticleItem {
  id: string;
  slug: string;
  legacyId?: string;
  categorySlug: CategorySlug;
  categoryNameHi: string;
  categoryNameEn?: string;
  headline: string;
  headlineEn?: string;
  summary: string;
  summaryEn?: string;
  paragraphs: string[];
  paragraphsEn?: string[];
  imageUrl: string;
  imageCaption: string;
  authorName: string;
  authorRole: string;
  authorInitials: string;
  publishedAt: string;
  displayDate: string;
  displayTime: string;
  readTimeMinutes: number;
  tags: string[];
  isBreaking?: boolean;
  isLeadStory?: boolean;
  isSubLead?: boolean;
  isPaywalled?: boolean;
  epaperPageNumber?: number;
}

export interface MarketBenchmark {
  symbol: string;
  labelHi: string;
  value: string;
  change: string;
  percent: string;
  isUp: boolean;
}

export interface MandiCommodityRate {
  id: string;
  commodityHi: string;
  marketCenter: string;
  unit: string;
  rate: string;
  change: string;
  isUp: boolean;
}

export interface VideoBriefItem {
  id: string;
  titleHi: string;
  duration: string;
  publishedLabel: string;
  categoryLabel: string;
  youtubeId: string;
  thumbnailUrl: string;
}

export interface EPaperHotspot {
  id: string;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  heightPercent: number;
  headline: string;
  subHeadline?: string;
  categoryHi: string;
  imageUrl?: string;
  bodyParagraphs: string[];
  articleSlug?: string;
}

export interface EPaperPage {
  id: string;
  pageNumber: number;
  sectionHi: string;
  isFreePreview: boolean;
  leadHeadline: string;
  secondaryHeadlines: string[];
  accentColor: string;
  imageUrl?: string | null;
  hotspots: EPaperHotspot[];
}

export interface EPaperEdition {
  id: string;
  publicationId: string;
  editionDate: string;
  displayDateHi: string;
  periodLabelHi: string;
  volumeLabel: string;
  cityHi: string;
  coverPrice: string;
  totalPages: number;
  freePreviewPages: number;
  pdfFilename: string;
  pages: EPaperPage[];
}

export interface DailyPdfArchiveItem {
  id: string;
  publishDate: string;
  displayDateHi: string;
  titleHi: string;
  filename: string;
  sizeLabel: string;
}
