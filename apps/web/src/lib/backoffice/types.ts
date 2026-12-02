export type UserRole = 'admin' | 'ceremonialist';

export type DressArtSide = 'left' | 'center' | 'right';

export type ConfirmationStatus = 'pending' | 'confirmed' | 'declined';

export type WeddingPlaceConfig = {
  name: string;
  address: string;
  timeLabel: string;
  mapUrl: string;
};

export type HotelSuggestion = {
  id: string;
  name: string;
  address: string;
  mapUrl: string;
  note: string;
};

export type WeddingRecord = {
  id: string;
  slug: string;
  bride: string;
  groom: string;
  siteTitle: string;
  primaryColor: string;
  dateTimeIso: string;
  photoUrl: string;
  message: string;
  quoteAuthor: string;
  closingLine: string;
  closingArtUrl: string;
  closingArtDesktopUrl: string;
  dressName: string;
  dressText: string;
  dressArtUrl: string;
  dressArtAlign: DressArtSide;
  albumArtUrl: string;
  logoUrl: string;
  giftsFlowerUrl: string;
  albumFlowerUrl: string;
  envelopeUrl: string;
  envelopeMobileUrl: string;
  ceremony: WeddingPlaceConfig;
  reception: WeddingPlaceConfig;
  visitorsIntro: string;
  hotels: HotelSuggestion[];
  rsvpDeadline: string | null;
  updatedAt: string;
};

export type GiftRecord = {
  id: string;
  weddingId: string;
  name: string;
  description: string;
  imageUrl: string;
  priceCents: number | null;
  link: string;
  active: boolean;
  sortOrder: number;
  claimedBy: string | null;
  claimedAt: string | null;
};

export type GuestRecord = {
  id: string;
  weddingId: string;
  firstName: string;
  lastName: string;
  family: string;
  status: ConfirmationStatus;
  confirmedAt: string | null;
  notes: string;
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  weddingId: string;
};

export type GuestFilter = 'all' | 'confirmed' | 'pending' | 'declined';

export type GuestStats = {
  total: number;
  confirmed: number;
  pending: number;
  declined: number;
  percent: number;
};

export type WeddingAlert = {
  id: string;
  tone: 'warn' | 'info';
  title: string;
  detail: string;
};

export type BackofficeState = {
  weddings: WeddingRecord[];
  gifts: GiftRecord[];
  guests: GuestRecord[];
};

export type PublicRsvpInput = {
  firstName: string;
  lastName: string;
  presence: 'yes' | 'no';
  notes: string;
};
