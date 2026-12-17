import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { getAuthUserEmail, isSupabaseConfigured, supabase, supabaseProjectRef } from '../supabase';
import {
  EQUIPMENT_CATALOG,
  PROJECTS,
  type EquipmentProduct,
  type ProjectCase,
} from '../data/companyData';
import {
  DEFAULT_GOOGLE_REVIEWS,
  DEFAULT_PAGE_EXTRAS,
  DEFAULT_SITE_CONTENT,
  type GoogleReviewRecord,
  type SiteContentConfig,
} from '../data/siteContentDefaults';
import {
  clearAllLocalMedia,
  getAllLocalMedia,
  putLocalMedia,
} from '../utils/localMediaStore';

export interface BookingRecord {
  id: string;
  refCode: string;
  fullName: string;
  phone: string;
  serviceType: string;
  area: string;
  preferredDate: string;
  timeSlot: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  estimatedTotalPkr: number;
  itemsCount: number;
  itemsSummary: string;
  specSummary: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuickLeadRecord {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  message?: string;
  interest: string;
  ownerId: string;
  createdAt?: unknown;
}

export interface QuoteRecord {
  id: string;
  title: string;
  recommendedKw: number;
  connectedWatts: number;
  panelCount: number;
  batteryKwh: number;
  seasonMode: 'summer' | 'winter';
  estimatedBudgetPkr: number;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaAssetRecord {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
  sizeBytes: number;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BackupLogRecord {
  id: string;
  label: string;
  recordCount: number;
  exportedBy: string;
  ownerId: string;
  createdAt?: unknown;
}

export interface AdminEmailRecord {
  email: string;
  label?: string;
  role: 'admin';
  addedBy: string;
  createdAt?: unknown;
}

export interface AccessRequestRecord {
  email: string;
  displayName: string;
  uid: string;
  domain: string;
  note: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PakMacronBackupFile {
  app: string;
  version: string;
  exportedAt: string;
  data: {
    equipment: EquipmentProduct[];
    projects: ProjectCase[];
    reviews?: GoogleReviewRecord[];
    leads?: QuickLeadRecord[];
    siteContent?: SiteContentConfig;
    bookings: BookingRecord[];
    quotes: QuoteRecord[];
    media: MediaAssetRecord[];
  };
}

const SUPER_ADMIN_EMAILS = new Set([
  'hasnainqura11@gmail.com',
  'hasnainali.hasnainq11@gmail.com',
  'hasnainaliqura@gmail.com',
]);

function isSuperAdminEmail(email?: string | null): boolean {
  return Boolean(email && SUPER_ADMIN_EMAILS.has(email.trim().toLowerCase()));
}

const LOCAL_CMS_STORAGE_KEY = 'pakmacron_demo_cms_v2';
const LOCAL_EXTRA_STORAGE_KEY = 'pakmacron_demo_records_v2';
const PUBLIC_CATALOG_CACHE_KEY = 'pakmacron_public_catalog_v1';

interface PublicCatalogCacheSnapshot {
  siteContent: Partial<SiteContentConfig> | null;
  equipment: EquipmentProduct[];
  projects: ProjectCase[];
  reviews: GoogleReviewRecord[];
  savedAt: number;
}

function collectReferencedMediaIds(
  siteContentObj: unknown,
  equipmentList: EquipmentProduct[],
  projectList: ProjectCase[]
): string[] {
  const ids = new Set<string>();
  const scanValue = (val: unknown) => {
    if (typeof val === 'string') {
      if (val.startsWith('#media:')) {
        const id = val.slice('#media:'.length).trim();
        if (id) ids.add(id);
      }
      return;
    }
    if (Array.isArray(val)) {
      val.forEach(scanValue);
      return;
    }
    if (val && typeof val === 'object') {
      Object.values(val as Record<string, unknown>).forEach(scanValue);
    }
  };
  scanValue(siteContentObj);
  equipmentList.forEach((e) => scanValue(e.image));
  projectList.forEach((p) => {
    scanValue(p.image);
    scanValue(p.galleryImages);
  });
  return Array.from(ids).slice(0, 60);
}

const LEGACY_DEMO_PROJECT_IDS = new Set([
  'tufail-colony-villa',
  'mashabrum-lodge',
  'kachura-cold-storage',
  'shigar-clinic',
  'hussainabad-irrigation',
  'satellite-town-home',
]);

const LEGACY_DEMO_REVIEW_IDS = new Set([
  'rev-akbar-khan',
  'rev-fatima-batool',
  'rev-tariq-mehmood',
  'rev-ghulam-abbas',
  'rev-zainab-bano',
]);

interface LocalExtraRecords {
  equipment: EquipmentProduct[];
  projects: ProjectCase[];
  reviews: GoogleReviewRecord[];
  leads: QuickLeadRecord[];
  bookings: BookingRecord[];
  quotes: QuoteRecord[];
  media: MediaAssetRecord[];
}

const EMPTY_LOCAL_EXTRA: LocalExtraRecords = {
  equipment: [],
  projects: [],
  reviews: [],
  leads: [],
  bookings: [],
  quotes: [],
  media: [],
};

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `id-${Date.now()}`;
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota
  }
}

function normalizeProjectRecord(raw: Partial<ProjectCase> & { id: string }): ProjectCase {
  const starter = PROJECTS.find((p) => p.id === raw.id);
  const statusValid =
    raw.status === 'Pending' || raw.status === 'In Progress' || raw.status === 'Completed'
      ? raw.status
      : starter?.status || 'Completed';

  return {
    id: raw.id,
    title: String(raw.title || starter?.title || 'Solar Project').slice(0, 120),
    location: String(raw.location || starter?.location || 'Skardu').slice(0, 100),
    sector:
      raw.sector === 'Residential' || raw.sector === 'Commercial' || raw.sector === 'Industrial'
        ? raw.sector
        : starter?.sector || 'Residential',
    status: statusValid,
    capacityKw: Math.max(0, Math.min(100000, Number(raw.capacityKw ?? starter?.capacityKw) || 0)),
    storageKwh: Math.max(0, Math.min(100000, Number(raw.storageKwh ?? starter?.storageKwh) || 0)),
    annualMwh: String(raw.annualMwh || starter?.annualMwh || '10 MWh / yr').slice(0, 40),
    savingsNote: String(raw.savingsNote || starter?.savingsNote || 'Verified Solar System').slice(
      0,
      240
    ),
    fullDescription: String(
      raw.fullDescription !== undefined ? raw.fullDescription : starter?.fullDescription || ''
    ).slice(0, 1500),
    year: String(raw.year || starter?.year || '2026').slice(0, 10),
    completionDate: String(
      raw.completionDate !== undefined ? raw.completionDate : starter?.completionDate || ''
    ).slice(0, 60),
    image: String(
      raw.image || starter?.image || '/src/assets/images/skardu_solar_villa_1796466264784.jpg'
    ).slice(0, 500),
    galleryImages: Array.isArray(raw.galleryImages)
      ? raw.galleryImages.slice(0, 20).map((g) => String(g).slice(0, 500))
      : starter?.galleryImages || [],
    clientReviewAuthor: String(
      raw.clientReviewAuthor !== undefined
        ? raw.clientReviewAuthor
        : starter?.clientReviewAuthor || ''
    ).slice(0, 100),
    clientReviewQuote: String(
      raw.clientReviewQuote !== undefined
        ? raw.clientReviewQuote
        : starter?.clientReviewQuote || ''
    ).slice(0, 600),
    clientReviewRating: Math.max(
      0,
      Math.min(5, Number(raw.clientReviewRating ?? starter?.clientReviewRating) || 0)
    ),
  };
}

async function compressImageToWebp(file: File): Promise<{
  blob: Blob;
  dataUrl: string;
  mimeType: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const origW = img.naturalWidth || 800;
        const origH = img.naturalHeight || 600;
        const maxSteps = [960, 720, 560, 420];
        let chosenCanvas = document.createElement('canvas');
        let mimeType = 'image/webp';
        let quality = 0.8;
        let dataUrl = '';

        for (const maxDim of maxSteps) {
          let w = origW;
          let h = origH;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.max(1, Math.round((h * maxDim) / w));
              w = maxDim;
            } else {
              w = Math.max(1, Math.round((w * maxDim) / h));
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context unavailable.'));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);

          quality = 0.8;
          mimeType = 'image/webp';
          dataUrl = canvas.toDataURL(mimeType, quality);
          if (!dataUrl.startsWith('data:image/webp')) {
            mimeType = 'image/jpeg';
            dataUrl = canvas.toDataURL(mimeType, quality);
          }

          while (dataUrl.length > 280000 && quality > 0.42) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL(mimeType, quality);
          }

          chosenCanvas = canvas;
          if (dataUrl.length <= 280000) {
            break;
          }
        }

        if (dataUrl.length > 380000) {
          quality = 0.35;
          dataUrl = chosenCanvas.toDataURL('image/jpeg', quality);
          mimeType = 'image/jpeg';
        }

        chosenCanvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to compress image.'));
              return;
            }
            resolve({ blob, dataUrl, mimeType });
          },
          mimeType,
          quality
        );
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function cleanSiteContentPayload(content: SiteContentConfig): SiteContentConfig {
  const mergedExtras = {
    ...DEFAULT_PAGE_EXTRAS,
    ...(content.pageExtras || {}),
  };

  return {
    ...content,
    companyName: content.companyName.trim().slice(0, 120),
    shortName: content.shortName.trim().slice(0, 60),
    address: content.address.trim().slice(0, 200),
    hours: content.hours.trim().slice(0, 80),
    whatsappNumber: content.whatsappNumber.trim().slice(0, 30),
    whatsappDigits: content.whatsappDigits.trim().slice(0, 25),
    googleMapsUrl: content.googleMapsUrl.trim().slice(0, 500),
    googleMapsRating: content.googleMapsRating.trim().slice(0, 10),
    googleMapsReviewCount: content.googleMapsReviewCount.trim().slice(0, 60),
    leadEngineerName: content.leadEngineerName.trim().slice(0, 80),
    leadEngineerRole: content.leadEngineerRole.trim().slice(0, 100),
    leadEngineerExperience: content.leadEngineerExperience.trim().slice(0, 60),
    leadEngineerBio: content.leadEngineerBio.trim().slice(0, 500),
    bookingButtonLabel: content.bookingButtonLabel.trim().slice(0, 40),
    footerDescription: content.footerDescription.trim().slice(0, 400),
    footerCopyright: content.footerCopyright.trim().slice(0, 120),
    footerSubtext: content.footerSubtext.trim().slice(0, 160),
    heroHeadlineLine1: content.heroHeadlineLine1.trim().slice(0, 80),
    heroHeadlineLine2: content.heroHeadlineLine2.trim().slice(0, 80),
    heroHeadlineLine3: content.heroHeadlineLine3.trim().slice(0, 80),
    heroSubtext: content.heroSubtext.trim().slice(0, 300),
    heroBgImage: content.heroBgImage.trim().slice(0, 500),
    heroOrbits: content.heroOrbits.slice(0, 6),
    packagesHeading: content.packagesHeading.trim().slice(0, 160),
    packagesSubtext: content.packagesSubtext.trim().slice(0, 300),
    packagesCtaLabel: content.packagesCtaLabel.trim().slice(0, 40),
    calendarHeading: content.calendarHeading.trim().slice(0, 160),
    packages: content.packages.slice(0, 12),
    facilitiesLeadText: content.facilitiesLeadText.trim().slice(0, 300),
    facilitiesHeading: content.facilitiesHeading.trim().slice(0, 160),
    facilitiesCtaLabel: content.facilitiesCtaLabel.trim().slice(0, 40),
    facilities: content.facilities.slice(0, 10),
    terrainHeading: content.terrainHeading.trim().slice(0, 160),
    terrainDescription: content.terrainDescription.trim().slice(0, 300),
    terrainCtaLabel: content.terrainCtaLabel.trim().slice(0, 40),
    terrainImageLeft: content.terrainImageLeft.trim().slice(0, 500),
    terrainImageTopCenter: content.terrainImageTopCenter.trim().slice(0, 500),
    terrainImageBottomCenter: content.terrainImageBottomCenter.trim().slice(0, 500),
    terrainImageRight: content.terrainImageRight.trim().slice(0, 500),
    labKicker: content.labKicker.trim().slice(0, 100),
    labHeading: content.labHeading.trim().slice(0, 160),
    labSubtext: content.labSubtext.trim().slice(0, 300),
    reviewsHeading: content.reviewsHeading.trim().slice(0, 160),
    reviewsSubtext: content.reviewsSubtext.trim().slice(0, 300),
    servicesPageTitle: content.servicesPageTitle.trim().slice(0, 180),
    servicesPageSubtext: content.servicesPageSubtext.trim().slice(0, 400),
    services: content.services.slice(0, 12),
    equipmentPageTitle: content.equipmentPageTitle.trim().slice(0, 180),
    equipmentPageSubtext: content.equipmentPageSubtext.trim().slice(0, 400),
    calculatorsPageTitle: content.calculatorsPageTitle.trim().slice(0, 180),
    calculatorsPageSubtext: content.calculatorsPageSubtext.trim().slice(0, 400),
    projectsPageTitle: content.projectsPageTitle.trim().slice(0, 180),
    projectsPageSubtext: content.projectsPageSubtext.trim().slice(0, 400),
    pageExtras: mergedExtras,
    demoAdminEmail: '',
    demoAdminPassword: '',
  };
}

function mapEquipmentRow(row: Record<string, unknown>): EquipmentProduct {
  return {
    id: String(row.id || ''),
    name: String(row.name || ''),
    category: (row.category as EquipmentProduct['category']) || 'Solar Panels',
    brand: String(row.brand || ''),
    specHighlight: String(row.spec_highlight ?? row.specHighlight ?? ''),
    warranty: String(row.warranty || ''),
    pricePkr: Number(row.price_pkr ?? row.pricePkr ?? 0),
    unitLabel: String(row.unit_label ?? row.unitLabel ?? 'per unit'),
    description: String(row.description || ''),
    image: String(row.image || ''),
    inStock: Boolean(row.in_stock ?? row.inStock ?? true),
  };
}

function mapProjectRow(row: Record<string, unknown>): ProjectCase {
  return normalizeProjectRecord({
    id: String(row.id || ''),
    title: String(row.title || ''),
    location: String(row.location || ''),
    sector: row.sector as ProjectCase['sector'],
    status: row.status as ProjectCase['status'],
    capacityKw: Number(row.capacity_kw ?? row.capacityKw ?? 0),
    storageKwh: Number(row.storage_kwh ?? row.storageKwh ?? 0),
    annualMwh: String(row.annual_mwh ?? row.annualMwh ?? ''),
    savingsNote: String(row.savings_note ?? row.savingsNote ?? ''),
    fullDescription: String(row.full_description ?? row.fullDescription ?? ''),
    year: String(row.year || '2026'),
    completionDate: String(row.completion_date ?? row.completionDate ?? ''),
    image: String(row.image || ''),
    galleryImages: Array.isArray(row.gallery_images ?? row.galleryImages)
      ? ((row.gallery_images ?? row.galleryImages) as string[])
      : [],
    clientReviewAuthor: String(row.client_review_author ?? row.clientReviewAuthor ?? ''),
    clientReviewQuote: String(row.client_review_quote ?? row.clientReviewQuote ?? ''),
    clientReviewRating: Number(row.client_review_rating ?? row.clientReviewRating ?? 0),
  });
}

function mapReviewRow(row: Record<string, unknown>): GoogleReviewRecord {
  return {
    id: String(row.id || ''),
    name: String(row.name || ''),
    location: String(row.location || ''),
    rating: Number(row.rating ?? 5),
    quote: String(row.quote || ''),
    dateLabel: String(row.date_label ?? row.dateLabel ?? ''),
    reviewUrl: String(row.review_url ?? row.reviewUrl ?? DEFAULT_SITE_CONTENT.googleMapsUrl),
    visible: Boolean(row.visible ?? true),
  };
}

function mapMediaRow(row: Record<string, unknown>): MediaAssetRecord {
  return {
    id: String(row.id || ''),
    name: String(row.name || 'image'),
    dataUrl: String(row.data_url ?? row.dataUrl ?? ''),
    mimeType: String(row.mime_type ?? row.mimeType ?? 'image/webp'),
    sizeBytes: Number(row.size_bytes ?? row.sizeBytes ?? 0),
    ownerId: String(row.owner_id ?? row.ownerId ?? ''),
    createdAt: row.created_at ?? row.createdAt,
    updatedAt: row.updated_at ?? row.updatedAt,
  };
}

function mapLeadRow(row: Record<string, unknown>): QuickLeadRecord {
  return {
    id: String(row.id || ''),
    fullName: String(row.full_name ?? row.fullName ?? ''),
    email: String(row.email || ''),
    phone: String(row.phone || ''),
    company: String(row.company || ''),
    message: String(row.message || ''),
    interest: String(row.interest || 'Solar Inquiry'),
    ownerId: String(row.owner_id ?? row.ownerId ?? 'public-guest'),
    createdAt: row.created_at ?? row.createdAt,
  };
}

function mapBookingRow(row: Record<string, unknown>): BookingRecord {
  return {
    id: String(row.id || ''),
    refCode: String(row.ref_code ?? row.refCode ?? ''),
    fullName: String(row.full_name ?? row.fullName ?? ''),
    phone: String(row.phone || ''),
    serviceType: String(row.service_type ?? row.serviceType ?? ''),
    area: String(row.area || ''),
    preferredDate: String(row.preferred_date ?? row.preferredDate ?? ''),
    timeSlot: String(row.time_slot ?? row.timeSlot ?? ''),
    notes: String(row.notes || ''),
    status: (row.status as BookingRecord['status']) || 'pending',
    estimatedTotalPkr: Number(row.estimated_total_pkr ?? row.estimatedTotalPkr ?? 0),
    itemsCount: Number(row.items_count ?? row.itemsCount ?? 0),
    itemsSummary: String(row.items_summary ?? row.itemsSummary ?? ''),
    specSummary: String(row.spec_summary ?? row.specSummary ?? ''),
    ownerId: String(row.owner_id ?? row.ownerId ?? 'public-guest'),
    createdAt: row.created_at ?? row.createdAt,
    updatedAt: row.updated_at ?? row.updatedAt,
  };
}

function mapQuoteRow(row: Record<string, unknown>): QuoteRecord {
  return {
    id: String(row.id || ''),
    title: String(row.title || ''),
    recommendedKw: Number(row.recommended_kw ?? row.recommendedKw ?? 0),
    connectedWatts: Number(row.connected_watts ?? row.connectedWatts ?? 0),
    panelCount: Number(row.panel_count ?? row.panelCount ?? 0),
    batteryKwh: Number(row.battery_kwh ?? row.batteryKwh ?? 0),
    seasonMode: (row.season_mode ?? row.seasonMode) === 'winter' ? 'winter' : 'summer',
    estimatedBudgetPkr: Number(row.estimated_budget_pkr ?? row.estimatedBudgetPkr ?? 0),
    ownerId: String(row.owner_id ?? row.ownerId ?? 'public-guest'),
    createdAt: row.created_at ?? row.createdAt,
    updatedAt: row.updated_at ?? row.updatedAt,
  };
}

function mapBackupRow(row: Record<string, unknown>): BackupLogRecord {
  return {
    id: String(row.id || ''),
    label: String(row.label || ''),
    recordCount: Number(row.record_count ?? row.recordCount ?? 0),
    exportedBy: String(row.exported_by ?? row.exportedBy ?? ''),
    ownerId: String(row.owner_id ?? row.ownerId ?? ''),
    createdAt: row.created_at ?? row.createdAt,
  };
}

interface SupabaseContextValue {
  supabaseConfigured: boolean;
  supabaseProjectRef: string;
  schemaMissing: boolean;
  user: User | null;
  signedInEmail: string;
  authReady: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  hasLocalDrafts: boolean;
  loadingCatalog: boolean;
  siteContent: SiteContentConfig;
  equipment: EquipmentProduct[];
  projects: ProjectCase[];
  reviews: GoogleReviewRecord[];
  leads: QuickLeadRecord[];
  bookings: BookingRecord[];
  quotes: QuoteRecord[];
  backupLogs: BackupLogRecord[];
  adminEmails: AdminEmailRecord[];
  accessRequests: AccessRequestRecord[];
  mediaMap: Record<string, string>;
  signInWithEmail: (email: string, password: string) => Promise<User>;
  sendPasswordReset: (email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  addAdminEmail: (email: string, label?: string) => Promise<void>;
  removeAdminEmail: (email: string) => Promise<void>;
  submitAdminAccessRequest: (note?: string) => Promise<void>;
  approveAccessRequest: (req: AccessRequestRecord) => Promise<void>;
  rejectAccessRequest: (email: string) => Promise<void>;
  recheckAdminAccess: () => Promise<boolean>;
  syncLocalDraftsToCloud: () => Promise<{ syncedItems: number }>;
  refreshPublicCatalog: () => Promise<void>;
  refreshPrivateData: () => Promise<void>;
  updateSiteContent: (nextContent: SiteContentConfig) => Promise<'cloud' | 'local'>;
  saveQuickLead: (payload: {
    fullName: string;
    email: string;
    phone?: string;
    company?: string;
    message?: string;
    interest?: string;
  }) => Promise<QuickLeadRecord>;
  deleteQuickLead: (leadId: string) => Promise<void>;
  saveBooking: (
    payload: Omit<BookingRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'status'>
  ) => Promise<BookingRecord>;
  updateBookingStatus: (
    bookingId: string,
    status: BookingRecord['status'],
    notes?: string
  ) => Promise<void>;
  deleteBooking: (bookingId: string) => Promise<void>;
  saveQuote: (
    payload: Omit<QuoteRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<QuoteRecord>;
  deleteQuote: (quoteId: string) => Promise<void>;
  upsertEquipment: (item: EquipmentProduct) => Promise<'cloud' | 'local'>;
  deleteEquipment: (id: string) => Promise<void>;
  upsertProject: (item: ProjectCase) => Promise<'cloud' | 'local'>;
  deleteProject: (id: string) => Promise<void>;
  upsertReview: (item: GoogleReviewRecord) => Promise<'cloud' | 'local'>;
  deleteReview: (id: string) => Promise<void>;
  uploadImageAsset: (
    file: File,
    label?: string
  ) => Promise<{ imageRef: string; storageMode: 'storage' | 'supabase-media' | 'local-preview' }>;
  exportJsonBackup: () => Promise<PakMacronBackupFile>;
  restoreJsonBackup: (file: File) => Promise<{
    equipmentCount: number;
    projectsCount: number;
    reviewsCount: number;
    bookingsCount: number;
    quotesCount: number;
    mediaCount: number;
  }>;
}

const SupabaseContext = createContext<SupabaseContextValue | undefined>(undefined);

export function SupabaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [signedInEmail, setSignedInEmail] = useState('');
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [isAdmin, setIsAdmin] = useState(false);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const autoSeededRef = useRef(false);

  const [localExtra, setLocalExtra] = useState<LocalExtraRecords>(() => {
    const raw = readLocalJson<Partial<LocalExtraRecords>>(LOCAL_EXTRA_STORAGE_KEY, EMPTY_LOCAL_EXTRA);
    return {
      equipment: Array.isArray(raw.equipment) ? raw.equipment : [],
      projects: Array.isArray(raw.projects) ? raw.projects : [],
      reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
      leads: Array.isArray(raw.leads) ? raw.leads : [],
      bookings: Array.isArray(raw.bookings) ? raw.bookings : [],
      quotes: Array.isArray(raw.quotes) ? raw.quotes : [],
      media: Array.isArray(raw.media) ? raw.media : [],
    };
  });

  const [localCmsOverride, setLocalCmsOverride] = useState<Partial<SiteContentConfig> | null>(() =>
    readLocalJson<Partial<SiteContentConfig> | null>(LOCAL_CMS_STORAGE_KEY, null)
  );

  const [initialCatalogCache] = useState<PublicCatalogCacheSnapshot | null>(() =>
    readLocalJson<PublicCatalogCacheSnapshot | null>(PUBLIC_CATALOG_CACHE_KEY, null)
  );

  const [cloudSiteContent, setCloudSiteContent] = useState<Partial<SiteContentConfig> | null>(
    () => initialCatalogCache?.siteContent ?? null
  );
  const [cloudSiteContentOwner, setCloudSiteContentOwner] = useState<string | null>(null);

  const [cloudEquipment, setCloudEquipment] = useState<EquipmentProduct[]>(
    () => (Array.isArray(initialCatalogCache?.equipment) ? initialCatalogCache.equipment : [])
  );
  const [cloudProjects, setCloudProjects] = useState<ProjectCase[]>(
    () => (Array.isArray(initialCatalogCache?.projects) ? initialCatalogCache.projects : [])
  );
  const [cloudReviews, setCloudReviews] = useState<GoogleReviewRecord[]>(
    () => (Array.isArray(initialCatalogCache?.reviews) ? initialCatalogCache.reviews : [])
  );
  const [cloudLeads, setCloudLeads] = useState<QuickLeadRecord[]>([]);
  const [cloudBookings, setCloudBookings] = useState<BookingRecord[]>([]);
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [backupLogs, setBackupLogs] = useState<BackupLogRecord[]>([]);
  const [adminEmails, setAdminEmails] = useState<AdminEmailRecord[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequestRecord[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetRecord[]>([]);
  const [localMediaAssets, setLocalMediaAssets] = useState<MediaAssetRecord[]>([]);

  const isSuperAdmin = Boolean(user && isSuperAdminEmail(signedInEmail));

  useEffect(() => {
    let active = true;
    void (async () => {
      if (localExtra.media.length > 0) {
        for (const m of localExtra.media) {
          await putLocalMedia({
            id: m.id,
            name: m.name,
            dataUrl: m.dataUrl,
            mimeType: m.mimeType,
            sizeBytes: m.sizeBytes,
            ownerId: m.ownerId || 'local-preview',
          });
        }
        if (active) {
          setLocalExtra((prev) => {
            const next = { ...prev, media: [] };
            writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
            return next;
          });
        }
      }
      const stored = await getAllLocalMedia();
      if (active) {
        setLocalMediaAssets(stored);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const hasLocalDrafts = Boolean(
    localCmsOverride ||
      localExtra.equipment.length > 0 ||
      localExtra.projects.length > 0 ||
      localExtra.reviews.length > 0 ||
      localMediaAssets.length > 0
  );

  const siteContent: SiteContentConfig = useMemo(() => {
    const effectiveCloud = cloudSiteContent || null;
    const rawMergedExtras = {
      ...DEFAULT_PAGE_EXTRAS,
      ...(effectiveCloud?.pageExtras || {}),
      ...(localCmsOverride?.pageExtras || {}),
    };
    const mergedPageExtras = {
      ...rawMergedExtras,
      agentGreeting: rawMergedExtras.agentGreeting?.includes('mein khush aamdeed')
        ? DEFAULT_PAGE_EXTRAS.agentGreeting
        : rawMergedExtras.agentGreeting,
      agentTrainingPrompt: rawMergedExtras.agentTrainingPrompt?.includes(
        'Always reply in polite Roman Urdu'
      )
        ? DEFAULT_PAGE_EXTRAS.agentTrainingPrompt
        : rawMergedExtras.agentTrainingPrompt,
    };

    return {
      ...DEFAULT_SITE_CONTENT,
      ...(effectiveCloud || {}),
      ...(localCmsOverride || {}),
      pageExtras: mergedPageExtras,
      demoAdminEmail: '',
      demoAdminPassword: '',
    };
  }, [cloudSiteContent, localCmsOverride]);

  const mediaMap = useMemo(() => {
    const map: Record<string, string> = {};
    localExtra.media.forEach((m) => {
      map[m.id] = m.dataUrl;
    });
    localMediaAssets.forEach((m) => {
      map[m.id] = m.dataUrl;
    });
    mediaAssets.forEach((m) => {
      map[m.id] = m.dataUrl;
    });
    return map;
  }, [mediaAssets, localMediaAssets, localExtra.media]);

  const cloudEquipmentIds = useMemo(
    () => new Set(cloudEquipment.map((e) => e.id)),
    [cloudEquipment]
  );
  const cloudProjectIds = useMemo(
    () => new Set(cloudProjects.map((p) => p.id)),
    [cloudProjects]
  );
  const cloudReviewIds = useMemo(
    () => new Set(cloudReviews.map((r) => r.id)),
    [cloudReviews]
  );

  const deletedStarterSet = useMemo(
    () => new Set(siteContent.pageExtras.deletedStarterIds || []),
    [siteContent.pageExtras.deletedStarterIds]
  );

  const equipment = useMemo(() => {
    const visibleDefaults = EQUIPMENT_CATALOG.filter((d) => !deletedStarterSet.has(d.id));
    const byId = new Map<string, EquipmentProduct>();
    visibleDefaults.forEach((item) => byId.set(item.id, item));
    localExtra.equipment.forEach((item) => byId.set(item.id, item));
    cloudEquipment.forEach((item) => byId.set(item.id, item));
    const combinedCloud = [...cloudEquipment, ...localExtra.equipment];
    const customFirst = combinedCloud.filter(
      (c, idx, arr) =>
        !EQUIPMENT_CATALOG.some((d) => d.id === c.id) &&
        arr.findIndex((x) => x.id === c.id) === idx
    );
    const mergedDefaults = visibleDefaults.map((d) => byId.get(d.id)!);
    return [...customFirst, ...mergedDefaults];
  }, [cloudEquipment, localExtra.equipment, deletedStarterSet]);

  const projects = useMemo(() => {
    const visibleDefaults = PROJECTS.filter((d) => !deletedStarterSet.has(d.id));
    const byId = new Map<string, ProjectCase>();
    visibleDefaults.forEach((p) => byId.set(p.id, normalizeProjectRecord(p)));
    localExtra.projects
      .filter((p) => !LEGACY_DEMO_PROJECT_IDS.has(p.id) && !deletedStarterSet.has(p.id))
      .forEach((p) => byId.set(p.id, normalizeProjectRecord(p)));
    cloudProjects
      .filter((p) => !LEGACY_DEMO_PROJECT_IDS.has(p.id) && !deletedStarterSet.has(p.id))
      .forEach((p) => byId.set(p.id, normalizeProjectRecord(p)));
    const combinedCloud = [...cloudProjects, ...localExtra.projects].filter(
      (c) => !LEGACY_DEMO_PROJECT_IDS.has(c.id) && !deletedStarterSet.has(c.id)
    );
    const customFirst = combinedCloud
      .filter(
        (c, idx, arr) =>
          !PROJECTS.some((d) => d.id === c.id) && arr.findIndex((x) => x.id === c.id) === idx
      )
      .map((p) => normalizeProjectRecord(p));
    const mergedDefaults = visibleDefaults.map((d) => byId.get(d.id)!);
    return [...customFirst, ...mergedDefaults];
  }, [cloudProjects, localExtra.projects, deletedStarterSet]);

  const reviews = useMemo(() => {
    const visibleDefaults = DEFAULT_GOOGLE_REVIEWS.filter((d) => !deletedStarterSet.has(d.id));
    const byId = new Map<string, GoogleReviewRecord>();
    visibleDefaults.forEach((r) => byId.set(r.id, r));
    localExtra.reviews
      .filter((r) => !LEGACY_DEMO_REVIEW_IDS.has(r.id) && !deletedStarterSet.has(r.id))
      .forEach((r) => byId.set(r.id, r));
    cloudReviews
      .filter((r) => !LEGACY_DEMO_REVIEW_IDS.has(r.id) && !deletedStarterSet.has(r.id))
      .forEach((r) => byId.set(r.id, r));
    const combinedCloud = [...cloudReviews, ...localExtra.reviews].filter(
      (c) => !LEGACY_DEMO_REVIEW_IDS.has(c.id) && !deletedStarterSet.has(c.id)
    );
    const customFirst = combinedCloud.filter(
      (c, idx, arr) =>
        !DEFAULT_GOOGLE_REVIEWS.some((d) => d.id === c.id) &&
        arr.findIndex((x) => x.id === c.id) === idx
    );
    const mergedDefaults = visibleDefaults.map((d) => byId.get(d.id)!);
    return [...customFirst, ...mergedDefaults];
  }, [cloudReviews, localExtra.reviews, deletedStarterSet]);

  const leads = useMemo(() => {
    const map = new Map<string, QuickLeadRecord>();
    localExtra.leads.forEach((l) => map.set(l.id, l));
    cloudLeads.forEach((l) => map.set(l.id, l));
    return Array.from(map.values());
  }, [cloudLeads, localExtra.leads]);

  const bookings = useMemo(() => {
    const map = new Map<string, BookingRecord>();
    localExtra.bookings.forEach((b) => map.set(b.id, b));
    cloudBookings.forEach((b) => map.set(b.id, b));
    return Array.from(map.values());
  }, [cloudBookings, localExtra.bookings]);

  const resolveAdminStatusForUser = useCallback(async (currentUser: User | null): Promise<boolean> => {
    if (!currentUser || !supabase) {
      setSignedInEmail('');
      setIsAdmin(false);
      return false;
    }

    const email = getAuthUserEmail(currentUser);
    setSignedInEmail(email);

    if (!email) {
      setIsAdmin(false);
      return false;
    }

    if (isSuperAdminEmail(email)) {
      setIsAdmin(true);
      return true;
    }

    try {
      const { data, error } = await supabase
        .from('admin_emails')
        .select('email')
        .eq('email', email)
        .maybeSingle();

      const granted = Boolean(!error && data?.email);
      setIsAdmin(granted);

      if (
        !granted &&
        typeof window !== 'undefined' &&
        window.location.pathname.startsWith('/admin')
      ) {
        const domain = (window.location.hostname || 'unknown').slice(0, 120);
        const metaName = (currentUser.user_metadata as Record<string, unknown> | undefined)
          ?.full_name;
        const displayName = String(metaName || email.split('@')[0] || 'Client').slice(0, 100);
        await supabase.from('access_requests').upsert(
          {
            email,
            display_name: displayName,
            uid: currentUser.id,
            domain,
            note: 'Signed in at /admin login page',
            status: 'pending',
          },
          { onConflict: 'email' }
        );
      }
      return granted;
    } catch {
      setIsAdmin(false);
      return false;
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      await resolveAdminStatusForUser(sessionUser);
      if (mounted) {
        setAuthReady(true);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      void resolveAdminStatusForUser(sessionUser).finally(() => {
        if (mounted) setAuthReady(true);
      });
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [resolveAdminStatusForUser]);

  const refreshPublicCatalog = useCallback(async () => {
    if (!supabase) {
      setLoadingCatalog(false);
      return;
    }

    setLoadingCatalog(true);
    try {
      const [eqRes, projRes, revRes, siteRes] = await Promise.all([
        supabase
          .from('equipment')
          .select(
            'id,name,category,brand,spec_highlight,warranty,price_pkr,unit_label,description,image,in_stock,updated_at'
          )
          .order('updated_at', { ascending: false })
          .limit(100),
        supabase
          .from('projects')
          .select(
            'id,title,location,sector,status,capacity_kw,storage_kwh,annual_mwh,savings_note,full_description,year,completion_date,image,gallery_images,client_review_author,client_review_quote,client_review_rating,updated_at'
          )
          .order('updated_at', { ascending: false })
          .limit(100),
        supabase
          .from('reviews')
          .select('id,name,location,rating,quote,date_label,review_url,visible,updated_at')
          .order('updated_at', { ascending: false })
          .limit(50),
        supabase.from('site_content').select('content,owner_id').eq('id', 'main').maybeSingle(),
      ]);

      const siteErrMsg = `${siteRes.error?.code || ''} ${siteRes.error?.message || ''} ${eqRes.error?.code || ''} ${eqRes.error?.message || ''}`;
      if (
        siteErrMsg.includes('PGRST205') ||
        siteErrMsg.includes('Could not find the table') ||
        siteErrMsg.includes('does not exist')
      ) {
        setSchemaMissing(true);
      } else if (!siteRes.error && !eqRes.error && !projRes.error) {
        setSchemaMissing(false);
      }

      let nextEq: EquipmentProduct[] = [];
      let nextProj: ProjectCase[] = [];
      let nextRev: GoogleReviewRecord[] = [];
      let nextSite: Partial<SiteContentConfig> | null = null;

      if (!eqRes.error && Array.isArray(eqRes.data)) {
        nextEq = eqRes.data.map((r) => mapEquipmentRow(r as Record<string, unknown>));
        setCloudEquipment(nextEq);
      }
      if (!projRes.error && Array.isArray(projRes.data)) {
        nextProj = projRes.data.map((r) => mapProjectRow(r as Record<string, unknown>));
        setCloudProjects(nextProj);
      }
      if (!revRes.error && Array.isArray(revRes.data)) {
        nextRev = revRes.data.map((r) => mapReviewRow(r as Record<string, unknown>));
        setCloudReviews(nextRev);
      }
      if (!siteRes.error && siteRes.data) {
        const row = siteRes.data as { content?: Partial<SiteContentConfig>; owner_id?: string };
        if (row.content && typeof row.content === 'object') {
          nextSite = row.content;
          setCloudSiteContent(row.content);
        }
        setCloudSiteContentOwner(String(row.owner_id || 'supabase'));
      }

      // Persist instant public SWR snapshot for 0ms repeat visits
      if (!siteRes.error || !eqRes.error || !projRes.error || !revRes.error) {
        writeLocalJson(PUBLIC_CATALOG_CACHE_KEY, {
          siteContent: nextSite,
          equipment: nextEq,
          projects: nextProj,
          reviews: nextRev,
          savedAt: Date.now(),
        });
      }

      // Only fetch referenced #media: assets during public page loads (avoid heavy table scan)
      const referencedIds = collectReferencedMediaIds(nextSite, nextEq, nextProj);
      if (referencedIds.length > 0) {
        const { data: refMedia, error: refMediaErr } = await supabase
          .from('media')
          .select('id,name,data_url,mime_type,size_bytes,owner_id,updated_at')
          .in('id', referencedIds);
        if (!refMediaErr && Array.isArray(refMedia)) {
          setMediaAssets(refMedia.map((r) => mapMediaRow(r as Record<string, unknown>)));
        }
      }
    } catch (error) {
      console.warn('Supabase public catalog sync note:', error);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  const refreshPrivateData = useCallback(async () => {
    if (!supabase || !authReady || !user) {
      setCloudBookings([]);
      setCloudLeads([]);
      setQuotes(localExtra.quotes);
      setBackupLogs([]);
      setAdminEmails([]);
      setAccessRequests([]);
      return;
    }

    try {
      const bookingsPromise = isAdmin
        ? supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(100)
        : supabase
            .from('bookings')
            .select('*')
            .eq('owner_id', user.id)
            .order('created_at', { ascending: false })
            .limit(50);

      const quotesPromise = isAdmin
        ? supabase.from('quotes').select('*').order('created_at', { ascending: false }).limit(100)
        : supabase
            .from('quotes')
            .select('*')
            .eq('owner_id', user.id)
            .order('created_at', { ascending: false })
            .limit(50);

      const [bRes, qRes] = await Promise.all([bookingsPromise, quotesPromise]);

      if (!bRes.error && Array.isArray(bRes.data)) {
        setCloudBookings(bRes.data.map((r) => mapBookingRow(r as Record<string, unknown>)));
      }
      if (!qRes.error && Array.isArray(qRes.data)) {
        setQuotes(qRes.data.map((r) => mapQuoteRow(r as Record<string, unknown>)));
      }

      if (isAdmin) {
        const [bkRes, leadRes, adminMediaRes] = await Promise.all([
          supabase.from('backups').select('*').order('created_at', { ascending: false }).limit(25),
          supabase.from('leads').select('*').order('created_at', { ascending: false }).limit(100),
          supabase.from('media').select('*').order('updated_at', { ascending: false }).limit(150),
        ]);
        if (!bkRes.error && Array.isArray(bkRes.data)) {
          setBackupLogs(bkRes.data.map((r) => mapBackupRow(r as Record<string, unknown>)));
        }
        if (!leadRes.error && Array.isArray(leadRes.data)) {
          setCloudLeads(leadRes.data.map((r) => mapLeadRow(r as Record<string, unknown>)));
        }
        if (!adminMediaRes.error && Array.isArray(adminMediaRes.data)) {
          setMediaAssets(adminMediaRes.data.map((r) => mapMediaRow(r as Record<string, unknown>)));
        }

        if (isSuperAdminEmail(signedInEmail)) {
          const [aeRes, arRes] = await Promise.all([
            supabase.from('admin_emails').select('*').order('created_at', { ascending: false }).limit(50),
            supabase
              .from('access_requests')
              .select('*')
              .order('updated_at', { ascending: false })
              .limit(50),
          ]);
          if (!aeRes.error && Array.isArray(aeRes.data)) {
            setAdminEmails(
              aeRes.data.map((r) => ({
                email: String((r as Record<string, unknown>).email || ''),
                label: String((r as Record<string, unknown>).label || 'Client Admin'),
                role: 'admin',
                addedBy: String((r as Record<string, unknown>).added_by || ''),
                createdAt: (r as Record<string, unknown>).created_at,
              }))
            );
          }
          if (!arRes.error && Array.isArray(arRes.data)) {
            setAccessRequests(
              arRes.data.map((r) => ({
                email: String((r as Record<string, unknown>).email || ''),
                displayName: String((r as Record<string, unknown>).display_name || ''),
                uid: String((r as Record<string, unknown>).uid || ''),
                domain: String((r as Record<string, unknown>).domain || ''),
                note: String((r as Record<string, unknown>).note || ''),
                status:
                  ((r as Record<string, unknown>).status as AccessRequestRecord['status']) ||
                  'pending',
                createdAt: (r as Record<string, unknown>).created_at,
                updatedAt: (r as Record<string, unknown>).updated_at,
              }))
            );
          }
        } else {
          setAdminEmails([]);
          setAccessRequests([]);
        }
      } else {
        setBackupLogs([]);
        setCloudLeads([]);
        setAdminEmails([]);
        setAccessRequests([]);
      }
    } catch (error) {
      console.warn('Supabase private data refresh note:', error);
    }
  }, [authReady, user, isAdmin, signedInEmail, localExtra.quotes]);

  useEffect(() => {
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  useEffect(() => {
    if (authReady) {
      void refreshPrivateData();
    }
  }, [authReady, user, isAdmin, refreshPrivateData]);

  // Silent starter catalog seed once when authorized Admin connects to Supabase
  useEffect(() => {
    if (!supabase || !authReady || !isAdmin || !user || loadingCatalog || autoSeededRef.current) {
      return;
    }
    const sb = supabase;
    const activeUid = user.id;
    autoSeededRef.current = true;
    const silentSync = async () => {
      try {
        let count = 0;

        const missingEq = EQUIPMENT_CATALOG.filter(
          (item) => !cloudEquipmentIds.has(item.id) && !deletedStarterSet.has(item.id)
        ).map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          brand: item.brand,
          spec_highlight: item.specHighlight,
          warranty: item.warranty,
          price_pkr: item.pricePkr,
          unit_label: item.unitLabel,
          description: item.description,
          image: item.image,
          in_stock: item.inStock,
          owner_id: activeUid,
        }));
        if (missingEq.length > 0) {
          const { error } = await sb
            .from('equipment')
            .upsert(missingEq, { onConflict: 'id' });
          if (!error) count += missingEq.length;
        }

        const missingProj = PROJECTS.filter(
          (proj) => !cloudProjectIds.has(proj.id) && !deletedStarterSet.has(proj.id)
        ).map((proj) => {
          const norm = normalizeProjectRecord(proj);
          return {
            id: norm.id,
            title: norm.title,
            location: norm.location,
            sector: norm.sector,
            status: norm.status || 'Completed',
            capacity_kw: norm.capacityKw,
            storage_kwh: norm.storageKwh,
            annual_mwh: norm.annualMwh,
            savings_note: norm.savingsNote,
            full_description: norm.fullDescription || '',
            year: norm.year,
            completion_date: norm.completionDate || '',
            image: norm.image,
            gallery_images: norm.galleryImages || [],
            client_review_author: norm.clientReviewAuthor || '',
            client_review_quote: norm.clientReviewQuote || '',
            client_review_rating: norm.clientReviewRating || 0,
            owner_id: activeUid,
          };
        });
        if (missingProj.length > 0) {
          const { error } = await sb
            .from('projects')
            .upsert(missingProj, { onConflict: 'id' });
          if (!error) count += missingProj.length;
        }

        const missingRev = DEFAULT_GOOGLE_REVIEWS.filter(
          (rev) => !cloudReviewIds.has(rev.id) && !deletedStarterSet.has(rev.id)
        ).map((rev) => ({
          id: rev.id,
          name: rev.name,
          location: rev.location,
          rating: rev.rating,
          quote: rev.quote,
          date_label: rev.dateLabel,
          review_url: rev.reviewUrl,
          visible: rev.visible,
          owner_id: activeUid,
        }));
        if (missingRev.length > 0) {
          const { error } = await sb
            .from('reviews')
            .upsert(missingRev, { onConflict: 'id' });
          if (!error) count += missingRev.length;
        }

        if (!cloudSiteContentOwner) {
          const { error } = await sb.from('site_content').upsert(
            {
              id: 'main',
              content: cleanSiteContentPayload(siteContent),
              owner_id: activeUid,
            },
            { onConflict: 'id' }
          );
          if (!error) count += 1;
        }

        if (count > 0) {
          await refreshPublicCatalog();
        }
      } catch {
        // Non-blocking starter seed
      }
    };
    void silentSync();
  }, [
    authReady,
    isAdmin,
    user,
    loadingCatalog,
    cloudEquipmentIds,
    cloudProjectIds,
    cloudReviewIds,
    cloudSiteContentOwner,
    deletedStarterSet,
    siteContent,
    refreshPublicCatalog,
  ]);

  const signInWithEmail = async (email: string, password: string): Promise<User> => {
    if (!supabase) {
      throw new Error(
        'Supabase is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables first.'
      );
    }
    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.user) {
      throw new Error(error?.message || 'Invalid email or password.');
    }
    setUser(data.user);
    await resolveAdminStatusForUser(data.user);
    return data.user;
  };

  const sendPasswordReset = async (email: string): Promise<void> => {
    if (!supabase) {
      throw new Error('Supabase is not connected yet.');
    }
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      throw new Error('Please enter your Admin Email address first.');
    }
    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/admin` : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
    if (error) {
      throw new Error(error.message);
    }
  };

  const signOutUser = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setSignedInEmail('');
    setIsAdmin(false);
  };

  const addAdminEmail = async (email: string, label?: string) => {
    if (!supabase || !user || !isSuperAdminEmail(signedInEmail)) {
      throw new Error('Only a primary super-admin account can authorize client admin emails.');
    }
    const cleanEmail = email.trim().toLowerCase().slice(0, 120);
    if (!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    const { error } = await supabase.from('admin_emails').upsert(
      {
        email: cleanEmail,
        label: (label || 'Client Admin').trim().slice(0, 80),
        role: 'admin',
        added_by: user.id,
      },
      { onConflict: 'email' }
    );
    if (error) {
      throw new Error(error.message);
    }
    await supabase
      .from('access_requests')
      .update({ status: 'approved' })
      .eq('email', cleanEmail);
    await refreshPrivateData();
  };

  const removeAdminEmail = async (email: string) => {
    if (!supabase || !user || !isSuperAdminEmail(signedInEmail)) {
      throw new Error('Only a primary super-admin account can revoke client admin access.');
    }
    const cleanEmail = email.trim().toLowerCase();
    if (isSuperAdminEmail(cleanEmail)) {
      throw new Error('Primary owner accounts cannot be removed.');
    }
    const { error } = await supabase.from('admin_emails').delete().eq('email', cleanEmail);
    if (error) {
      throw new Error(error.message);
    }
    await refreshPrivateData();
  };

  const submitAdminAccessRequest = async (note?: string) => {
    if (!supabase || !user) {
      throw new Error('Please sign in first.');
    }
    const email = getAuthUserEmail(user) || signedInEmail;
    if (!email) {
      throw new Error('Signed-in account has no email address.');
    }
    const domain =
      typeof window !== 'undefined' ? (window.location.hostname || 'unknown').slice(0, 120) : 'web';
    const metaName = (user.user_metadata as Record<string, unknown> | undefined)?.full_name;
    const displayName = String(metaName || email.split('@')[0] || 'Client').slice(0, 100);
    const cleanNote = (note || 'Requested admin edit access').trim().slice(0, 300);

    const { error } = await supabase.from('access_requests').upsert(
      {
        email,
        display_name: displayName,
        uid: user.id,
        domain,
        note: cleanNote,
        status: 'pending',
      },
      { onConflict: 'email' }
    );
    if (error) {
      throw new Error(error.message);
    }
  };

  const approveAccessRequest = async (req: AccessRequestRecord) => {
    await addAdminEmail(req.email, req.displayName || 'Client Admin');
  };

  const rejectAccessRequest = async (email: string) => {
    if (!supabase || !user || !isSuperAdminEmail(signedInEmail)) {
      throw new Error('Only a primary super-admin account can manage access requests.');
    }
    const { error } = await supabase
      .from('access_requests')
      .delete()
      .eq('email', email.trim().toLowerCase());
    if (error) {
      throw new Error(error.message);
    }
    await refreshPrivateData();
  };

  const recheckAdminAccess = async (): Promise<boolean> => {
    if (!supabase) return false;
    const { data } = await supabase.auth.getUser();
    const current = data.user;
    setUser(current);
    const granted = await resolveAdminStatusForUser(current);
    if (granted) {
      await Promise.all([refreshPublicCatalog(), refreshPrivateData()]);
    }
    return granted;
  };

  const updateSiteContent = async (nextContent: SiteContentConfig): Promise<'cloud' | 'local'> => {
    if (supabase && user && isAdmin) {
      const cleaned = cleanSiteContentPayload(nextContent);
      const { error } = await supabase.from('site_content').upsert(
        {
          id: 'main',
          content: cleaned,
          owner_id: cloudSiteContentOwner || user.id,
        },
        { onConflict: 'id' }
      );
      if (error) {
        throw new Error(`Supabase site_content save error: ${error.message}`);
      }
      setCloudSiteContent(cleaned);
      setCloudSiteContentOwner(cloudSiteContentOwner || user.id);
      setLocalCmsOverride(null);
      localStorage.removeItem(LOCAL_CMS_STORAGE_KEY);
      await refreshPublicCatalog();
      return 'cloud';
    }

    const cleanOverride = { ...nextContent };
    setLocalCmsOverride(cleanOverride);
    writeLocalJson(LOCAL_CMS_STORAGE_KEY, cleanOverride);
    return 'local';
  };

  const saveQuickLead = async (payload: {
    fullName: string;
    email: string;
    phone?: string;
    company?: string;
    message?: string;
    interest?: string;
  }): Promise<QuickLeadRecord> => {
    const ownerId = user ? user.id : 'public-guest';
    const id = sanitizeId(`ld-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
    const cleanCompany = (payload.company || '').trim().slice(0, 100);
    const cleanPhone = (payload.phone || '').trim().slice(0, 30);
    const cleanMessage = (payload.message || '').trim().slice(0, 600);
    const record: QuickLeadRecord = {
      id,
      fullName: payload.fullName.trim().slice(0, 100),
      email: payload.email.trim().slice(0, 120),
      phone: cleanPhone,
      company: cleanCompany,
      message: cleanMessage,
      interest: (payload.interest || cleanCompany || 'Solar Inquiry').slice(0, 80),
      ownerId,
      createdAt: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase.from('leads').insert({
        id: record.id,
        full_name: record.fullName,
        email: record.email,
        phone: record.phone || '',
        company: record.company || '',
        message: record.message || '',
        interest: record.interest,
        owner_id: record.ownerId,
      });
      if (error) {
        throw new Error(`Unable to submit inquiry to Supabase: ${error.message}`);
      }
    }

    setLocalExtra((prev) => {
      const next = {
        ...prev,
        leads: [record, ...prev.leads],
      };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
    if (user && isAdmin) {
      await refreshPrivateData();
    }
    return record;
  };

  const deleteQuickLead = async (leadId: string) => {
    if (supabase && user && isAdmin) {
      const { error } = await supabase.from('leads').delete().eq('id', leadId);
      if (error) {
        throw new Error(error.message);
      }
      await refreshPrivateData();
    }
    setLocalExtra((prev) => {
      const next = {
        ...prev,
        leads: prev.leads.filter((l) => l.id !== leadId),
      };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const saveBooking = async (
    payload: Omit<BookingRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'status'>
  ): Promise<BookingRecord> => {
    const ownerId = user ? user.id : 'public-guest';
    const id = sanitizeId(`bk-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
    const record: BookingRecord = {
      id,
      refCode: payload.refCode.slice(0, 32),
      fullName: payload.fullName.trim().slice(0, 100),
      phone: payload.phone.trim().slice(0, 30),
      serviceType: payload.serviceType.slice(0, 80),
      area: payload.area.slice(0, 100),
      preferredDate: payload.preferredDate.slice(0, 20),
      timeSlot: payload.timeSlot.slice(0, 30),
      notes: (payload.notes || '').slice(0, 600),
      status: 'pending',
      estimatedTotalPkr: Math.max(0, Math.min(500000000, Number(payload.estimatedTotalPkr) || 0)),
      itemsCount: Math.max(0, Math.min(500, Number(payload.itemsCount) || 0)),
      itemsSummary: (payload.itemsSummary || '').slice(0, 1000),
      specSummary: (payload.specSummary || '').slice(0, 400),
      ownerId,
      createdAt: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase.from('bookings').insert({
        id: record.id,
        ref_code: record.refCode,
        full_name: record.fullName,
        phone: record.phone,
        service_type: record.serviceType,
        area: record.area,
        preferred_date: record.preferredDate,
        time_slot: record.timeSlot,
        notes: record.notes,
        status: record.status,
        estimated_total_pkr: record.estimatedTotalPkr,
        items_count: record.itemsCount,
        items_summary: record.itemsSummary,
        spec_summary: record.specSummary,
        owner_id: record.ownerId,
      });
      if (error) {
        throw new Error(`Unable to save booking to Supabase: ${error.message}`);
      }
    }

    setLocalExtra((prev) => {
      const next = {
        ...prev,
        bookings: [record, ...prev.bookings],
      };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });

    if (user) {
      await refreshPrivateData();
    }
    return record;
  };

  const updateBookingStatus = async (
    bookingId: string,
    status: BookingRecord['status'],
    notes?: string
  ) => {
    if (supabase && user && isAdmin) {
      const updates: Record<string, unknown> = { status };
      if (notes !== undefined) {
        updates.notes = notes.slice(0, 600);
      }
      const { error } = await supabase.from('bookings').update(updates).eq('id', bookingId);
      if (error) {
        throw new Error(error.message);
      }
      await refreshPrivateData();
      return;
    }

    setLocalExtra((prev) => {
      const next = {
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
      };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const deleteBooking = async (bookingId: string) => {
    if (supabase && user && isAdmin) {
      const { error } = await supabase.from('bookings').delete().eq('id', bookingId);
      if (error) {
        throw new Error(error.message);
      }
      await refreshPrivateData();
    }

    setLocalExtra((prev) => {
      const next = {
        ...prev,
        bookings: prev.bookings.filter((b) => b.id !== bookingId),
      };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const saveQuote = async (
    payload: Omit<QuoteRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ): Promise<QuoteRecord> => {
    const id = sanitizeId(`qt-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
    const ownerId = user ? user.id : 'public-guest';
    const record: QuoteRecord = {
      id,
      title: payload.title.trim().slice(0, 120),
      recommendedKw: Math.max(0, Math.min(100000, Number(payload.recommendedKw) || 0)),
      connectedWatts: Math.max(0, Math.min(100000000, Number(payload.connectedWatts) || 0)),
      panelCount: Math.max(0, Math.min(100000, Number(payload.panelCount) || 0)),
      batteryKwh: Math.max(0, Math.min(100000, Number(payload.batteryKwh) || 0)),
      seasonMode: payload.seasonMode,
      estimatedBudgetPkr: Math.max(0, Math.min(500000000, Number(payload.estimatedBudgetPkr) || 0)),
      ownerId,
      createdAt: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase.from('quotes').insert({
        id: record.id,
        title: record.title,
        recommended_kw: record.recommendedKw,
        connected_watts: record.connectedWatts,
        panel_count: record.panelCount,
        battery_kwh: record.batteryKwh,
        season_mode: record.seasonMode,
        estimated_budget_pkr: record.estimatedBudgetPkr,
        owner_id: record.ownerId,
      });
      if (error) {
        throw new Error(`Unable to save quote to Supabase: ${error.message}`);
      }
    }

    setLocalExtra((prev) => {
      const next = {
        ...prev,
        quotes: [record, ...prev.quotes],
      };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
    setQuotes((prev) => [record, ...prev]);

    return record;
  };

  const deleteQuote = async (quoteId: string) => {
    if (supabase && user) {
      const { error } = await supabase.from('quotes').delete().eq('id', quoteId);
      if (error) {
        throw new Error(error.message);
      }
      await refreshPrivateData();
    }
    setLocalExtra((prev) => {
      const next = {
        ...prev,
        quotes: prev.quotes.filter((q) => q.id !== quoteId),
      };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const upsertEquipment = async (item: EquipmentProduct): Promise<'cloud' | 'local'> => {
    const id = sanitizeId(item.id);
    if (supabase && user && isAdmin) {
      const { error } = await supabase.from('equipment').upsert(
        {
          id,
          name: item.name.trim().slice(0, 120),
          category: item.category,
          brand: item.brand.trim().slice(0, 60),
          spec_highlight: item.specHighlight.trim().slice(0, 160),
          warranty: item.warranty.trim().slice(0, 80),
          price_pkr: Math.max(0, Math.min(100000000, Number(item.pricePkr) || 0)),
          unit_label: item.unitLabel.trim().slice(0, 40),
          description: item.description.trim().slice(0, 600),
          image: item.image.trim().slice(0, 500),
          in_stock: Boolean(item.inStock),
          owner_id: user.id,
        },
        { onConflict: 'id' }
      );
      if (error) {
        throw new Error(`Supabase equipment save error: ${error.message}`);
      }
      await refreshPublicCatalog();
      return 'cloud';
    }

    setLocalExtra((prev) => {
      const nextEq = [...prev.equipment.filter((x) => x.id !== id), { ...item, id }];
      const next = { ...prev, equipment: nextEq };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
    return 'local';
  };

  const markStarterIdDeleted = async (id: string) => {
    const nextDeleted = Array.from(
      new Set([...(siteContent.pageExtras.deletedStarterIds || []), id])
    ).slice(-100);
    await updateSiteContent({
      ...siteContent,
      pageExtras: {
        ...siteContent.pageExtras,
        deletedStarterIds: nextDeleted,
      },
    });
  };

  const deleteEquipment = async (id: string) => {
    if (supabase && user && isAdmin && cloudEquipmentIds.has(id)) {
      const { error } = await supabase.from('equipment').delete().eq('id', id);
      if (error) {
        throw new Error(error.message);
      }
      await refreshPublicCatalog();
    }
    if (EQUIPMENT_CATALOG.some((item) => item.id === id)) {
      await markStarterIdDeleted(id);
    }
    setLocalExtra((prev) => {
      const next = { ...prev, equipment: prev.equipment.filter((x) => x.id !== id) };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const upsertProject = async (item: ProjectCase): Promise<'cloud' | 'local'> => {
    const id = sanitizeId(item.id);
    const norm = normalizeProjectRecord({ ...item, id });
    if (supabase && user && isAdmin) {
      const { error } = await supabase.from('projects').upsert(
        {
          id,
          title: norm.title,
          location: norm.location,
          sector: norm.sector,
          status: norm.status || 'Completed',
          capacity_kw: norm.capacityKw,
          storage_kwh: norm.storageKwh,
          annual_mwh: norm.annualMwh,
          savings_note: norm.savingsNote,
          full_description: norm.fullDescription || '',
          year: norm.year,
          completion_date: norm.completionDate || '',
          image: norm.image,
          gallery_images: norm.galleryImages || [],
          client_review_author: norm.clientReviewAuthor || '',
          client_review_quote: norm.clientReviewQuote || '',
          client_review_rating: norm.clientReviewRating || 0,
          owner_id: user.id,
        },
        { onConflict: 'id' }
      );
      if (error) {
        throw new Error(`Supabase project save error: ${error.message}`);
      }
      await refreshPublicCatalog();
      return 'cloud';
    }

    setLocalExtra((prev) => {
      const nextProj = [...prev.projects.filter((x) => x.id !== id), norm];
      const next = { ...prev, projects: nextProj };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
    return 'local';
  };

  const deleteProject = async (id: string) => {
    if (supabase && user && isAdmin && cloudProjectIds.has(id)) {
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) {
        throw new Error(error.message);
      }
      await refreshPublicCatalog();
    }
    if (PROJECTS.some((item) => item.id === id)) {
      await markStarterIdDeleted(id);
    }
    setLocalExtra((prev) => {
      const next = { ...prev, projects: prev.projects.filter((x) => x.id !== id) };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const upsertReview = async (item: GoogleReviewRecord): Promise<'cloud' | 'local'> => {
    const id = sanitizeId(item.id);
    if (supabase && user && isAdmin) {
      const { error } = await supabase.from('reviews').upsert(
        {
          id,
          name: item.name.trim().slice(0, 100),
          location: item.location.trim().slice(0, 100),
          rating: Math.max(1, Math.min(5, Number(item.rating) || 5)),
          quote: item.quote.trim().slice(0, 500),
          date_label: item.dateLabel.trim().slice(0, 60),
          review_url: item.reviewUrl.trim().slice(0, 500),
          visible: Boolean(item.visible),
          owner_id: user.id,
        },
        { onConflict: 'id' }
      );
      if (error) {
        throw new Error(`Supabase review save error: ${error.message}`);
      }
      await refreshPublicCatalog();
      return 'cloud';
    }

    setLocalExtra((prev) => {
      const nextRev = [...prev.reviews.filter((x) => x.id !== id), { ...item, id }];
      const next = { ...prev, reviews: nextRev };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
    return 'local';
  };

  const deleteReview = async (id: string) => {
    if (supabase && user && isAdmin && cloudReviewIds.has(id)) {
      const { error } = await supabase.from('reviews').delete().eq('id', id);
      if (error) {
        throw new Error(error.message);
      }
      await refreshPublicCatalog();
    }
    if (DEFAULT_GOOGLE_REVIEWS.some((item) => item.id === id)) {
      await markStarterIdDeleted(id);
    }
    setLocalExtra((prev) => {
      const next = { ...prev, reviews: prev.reviews.filter((x) => x.id !== id) };
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const uploadImageAsset = async (
    file: File,
    label?: string
  ): Promise<{ imageRef: string; storageMode: 'storage' | 'supabase-media' | 'local-preview' }> => {
    const { blob, dataUrl, mimeType } = await compressImageToWebp(file);
    const mediaId = sanitizeId(`img-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
    const cleanName = (label || file.name || 'solar-image').slice(0, 120);

    if (supabase && user && isAdmin) {
      // Try Supabase Storage bucket first; fall back cleanly to public.media table
      const ext = mimeType === 'image/jpeg' ? 'jpg' : 'webp';
      const storagePath = `uploads/${mediaId}.${ext}`;
      const uploadRes = await supabase.storage
        .from('pak-macron-media')
        .upload(storagePath, blob, { contentType: mimeType, upsert: true });

      if (!uploadRes.error) {
        const { data: pubData } = supabase.storage
          .from('pak-macron-media')
          .getPublicUrl(storagePath);
        if (pubData?.publicUrl) {
          return { imageRef: pubData.publicUrl.slice(0, 500), storageMode: 'storage' };
        }
      }

      const mediaDoc: MediaAssetRecord = {
        id: mediaId,
        name: cleanName,
        dataUrl,
        mimeType,
        sizeBytes: dataUrl.length,
        ownerId: user.id,
      };
      const { error: dbErr } = await supabase.from('media').upsert(
        {
          id: mediaId,
          name: cleanName,
          data_url: dataUrl,
          mime_type: mimeType,
          size_bytes: dataUrl.length,
          owner_id: user.id,
        },
        { onConflict: 'id' }
      );
      if (dbErr) {
        throw new Error(`Image upload error: ${dbErr.message}`);
      }
      setMediaAssets((prev) => [mediaDoc, ...prev.filter((m) => m.id !== mediaId)]);
      return { imageRef: `#media:${mediaId}`, storageMode: 'supabase-media' };
    }

    const localMedia: MediaAssetRecord = {
      id: mediaId,
      name: cleanName,
      dataUrl,
      mimeType,
      sizeBytes: dataUrl.length,
      ownerId: 'local-preview',
    };
    await putLocalMedia(localMedia);
    setLocalMediaAssets((prev) => [localMedia, ...prev.filter((m) => m.id !== mediaId)]);
    return { imageRef: `#media:${mediaId}`, storageMode: 'local-preview' };
  };

  const syncLocalDraftsToCloud = async (): Promise<{ syncedItems: number }> => {
    if (!supabase || !user || !isAdmin) {
      throw new Error('Sign in with an authorized Admin Email & Password first.');
    }

    let syncedItems = 0;
    const allLocalMedia = [...localMediaAssets, ...localExtra.media].filter(
      (m, i, arr) => m && m.id && m.dataUrl && arr.findIndex((x) => x.id === m.id) === i
    );

    for (const m of allLocalMedia) {
      if (m.dataUrl.length <= 450000) {
        const id = sanitizeId(m.id);
        const { error } = await supabase.from('media').upsert(
          {
            id,
            name: String(m.name || 'uploaded-image').slice(0, 120),
            data_url: m.dataUrl,
            mime_type: String(m.mimeType || 'image/webp').slice(0, 40),
            size_bytes: Math.min(450000, Math.max(10, m.dataUrl.length)),
            owner_id: user.id,
          },
          { onConflict: 'id' }
        );
        if (error) throw new Error(error.message);
        syncedItems++;
      }
    }

    if (localCmsOverride) {
      await updateSiteContent(siteContent);
      syncedItems++;
    }

    for (const eq of localExtra.equipment) {
      await upsertEquipment(eq);
      syncedItems++;
    }
    for (const pr of localExtra.projects) {
      await upsertProject(pr);
      syncedItems++;
    }
    for (const rv of localExtra.reviews) {
      await upsertReview(rv);
      syncedItems++;
    }

    await clearAllLocalMedia();
    setLocalMediaAssets([]);
    setLocalCmsOverride(null);
    localStorage.removeItem(LOCAL_CMS_STORAGE_KEY);
    setLocalExtra(EMPTY_LOCAL_EXTRA);
    writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, EMPTY_LOCAL_EXTRA);
    await refreshPublicCatalog();
    return { syncedItems };
  };

  const exportJsonBackup = async (): Promise<PakMacronBackupFile> => {
    const allMedia = [...mediaAssets, ...localMediaAssets, ...localExtra.media].filter(
      (m, i, arr) => arr.findIndex((x) => x.id === m.id) === i
    );
    const cleanSiteContent = {
      ...siteContent,
      demoAdminEmail: '',
      demoAdminPassword: '',
    };

    const backup: PakMacronBackupFile = {
      app: 'Pak Macron Engineering Services Pvt. Ltd.',
      version: '4.0-supabase',
      exportedAt: new Date().toISOString(),
      data: {
        equipment,
        projects,
        reviews,
        leads,
        siteContent: cleanSiteContent,
        bookings,
        quotes,
        media: allMedia,
      },
    };

    const totalRecords =
      backup.data.equipment.length +
      backup.data.projects.length +
      (backup.data.reviews?.length || 0) +
      (backup.data.leads?.length || 0) +
      backup.data.bookings.length +
      backup.data.quotes.length +
      backup.data.media.length +
      1;

    const jsonString = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pak-macron-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (supabase && user && isAdmin) {
      const logId = sanitizeId(`bkp-${Date.now()}`);
      const { error } = await supabase.from('backups').upsert(
        {
          id: logId,
          label: `Full Snapshot (${new Date().toLocaleDateString()})`,
          record_count: totalRecords,
          exported_by: (getAuthUserEmail(user) || signedInEmail || 'admin').slice(0, 120),
          owner_id: user.id,
        },
        { onConflict: 'id' }
      );
      if (error) {
        throw new Error(error.message);
      }
      await refreshPrivateData();
    }

    return backup;
  };

  const restoreJsonBackup = async (file: File) => {
    const rawText = await file.text();
    const parsed = JSON.parse(rawText) as Partial<PakMacronBackupFile>;
    if (!parsed || !parsed.data || typeof parsed.data !== 'object') {
      throw new Error('Invalid Pak Macron backup JSON structure.');
    }

    const eqList = Array.isArray(parsed.data.equipment) ? parsed.data.equipment : [];
    const projList = Array.isArray(parsed.data.projects) ? parsed.data.projects : [];
    const revList = Array.isArray(parsed.data.reviews) ? parsed.data.reviews : [];
    const leadList = Array.isArray(parsed.data.leads) ? parsed.data.leads : [];
    const bkList = Array.isArray(parsed.data.bookings) ? parsed.data.bookings : [];
    const qtList = Array.isArray(parsed.data.quotes) ? parsed.data.quotes : [];
    const mediaList = Array.isArray(parsed.data.media) ? parsed.data.media : [];
    const restoredContent = parsed.data.siteContent;

    if (supabase && user && isAdmin) {
      const mediaRows = mediaList
        .slice(0, 80)
        .filter((m) => m && m.id && m.dataUrl && m.dataUrl.length <= 450000)
        .map((m) => ({
          id: sanitizeId(m.id),
          name: String(m.name || 'restored-image').slice(0, 120),
          data_url: String(m.dataUrl),
          mime_type: String(m.mimeType || 'image/webp').slice(0, 40),
          size_bytes: Math.min(450000, Math.max(10, Number(m.sizeBytes) || m.dataUrl.length)),
          owner_id: user.id,
        }));
      if (mediaRows.length > 0) {
        const { error } = await supabase.from('media').upsert(mediaRows, { onConflict: 'id' });
        if (error) throw new Error(error.message);
      }

      const eqRows = eqList
        .slice(0, 80)
        .filter((eq) => eq && eq.id && eq.name)
        .map((eq) => ({
          id: sanitizeId(eq.id),
          name: String(eq.name).slice(0, 120),
          category: eq.category || 'Solar Panels',
          brand: String(eq.brand || 'Tier-1').slice(0, 60),
          spec_highlight: String(eq.specHighlight || 'Standard Spec').slice(0, 160),
          warranty: String(eq.warranty || '1 Year').slice(0, 80),
          price_pkr: Math.max(0, Math.min(100000000, Number(eq.pricePkr) || 0)),
          unit_label: String(eq.unitLabel || 'per unit').slice(0, 40),
          description: String(eq.description || 'Solar equipment').slice(0, 600),
          image: String(
            eq.image || '/src/assets/images/solar_equipment_showroom_1796466263101.jpg'
          ).slice(0, 500),
          in_stock: Boolean(eq.inStock ?? true),
          owner_id: user.id,
        }));
      if (eqRows.length > 0) {
        const { error } = await supabase.from('equipment').upsert(eqRows, { onConflict: 'id' });
        if (error) throw new Error(error.message);
      }

      const projRows = projList
        .slice(0, 80)
        .filter((pr) => pr && pr.id && pr.title)
        .map((pr) => {
          const id = sanitizeId(pr.id);
          const norm = normalizeProjectRecord({ ...pr, id });
          return {
            id,
            title: norm.title,
            location: norm.location,
            sector: norm.sector,
            status: norm.status || 'Completed',
            capacity_kw: norm.capacityKw,
            storage_kwh: norm.storageKwh,
            annual_mwh: norm.annualMwh,
            savings_note: norm.savingsNote,
            full_description: norm.fullDescription || '',
            year: norm.year,
            completion_date: norm.completionDate || '',
            image: norm.image,
            gallery_images: norm.galleryImages || [],
            client_review_author: norm.clientReviewAuthor || '',
            client_review_quote: norm.clientReviewQuote || '',
            client_review_rating: norm.clientReviewRating || 0,
            owner_id: user.id,
          };
        });
      if (projRows.length > 0) {
        const { error } = await supabase.from('projects').upsert(projRows, { onConflict: 'id' });
        if (error) throw new Error(error.message);
      }

      const revRows = revList
        .slice(0, 50)
        .filter((rv) => rv && rv.id && rv.name && rv.quote)
        .map((rv) => ({
          id: sanitizeId(rv.id),
          name: String(rv.name).slice(0, 100),
          location: String(rv.location || 'Skardu').slice(0, 100),
          rating: Math.max(1, Math.min(5, Number(rv.rating) || 5)),
          quote: String(rv.quote).slice(0, 500),
          date_label: String(rv.dateLabel || 'Verified Review').slice(0, 60),
          review_url: String(rv.reviewUrl || DEFAULT_SITE_CONTENT.googleMapsUrl).slice(0, 500),
          visible: Boolean(rv.visible ?? true),
          owner_id: user.id,
        }));
      if (revRows.length > 0) {
        const { error } = await supabase.from('reviews').upsert(revRows, { onConflict: 'id' });
        if (error) throw new Error(error.message);
      }

      if (restoredContent && restoredContent.companyName) {
        const mergedCms = cleanSiteContentPayload({
          ...DEFAULT_SITE_CONTENT,
          ...restoredContent,
          pageExtras: {
            ...DEFAULT_PAGE_EXTRAS,
            ...(restoredContent.pageExtras || {}),
          },
        });
        const { error } = await supabase.from('site_content').upsert(
          {
            id: 'main',
            content: mergedCms,
            owner_id: cloudSiteContentOwner || user.id,
          },
          { onConflict: 'id' }
        );
        if (error) throw new Error(error.message);
      }

      const bkRows = bkList
        .slice(0, 80)
        .filter((bk) => bk && bk.id && bk.fullName)
        .map((bk) => ({
          id: sanitizeId(bk.id),
          ref_code: String(bk.refCode || 'PM-RST').slice(0, 32),
          full_name: String(bk.fullName).slice(0, 100),
          phone: String(bk.phone || '03422900942').slice(0, 30),
          service_type: String(bk.serviceType || 'Residential Solar PV Installation').slice(0, 80),
          area: String(bk.area || 'Skardu').slice(0, 100),
          preferred_date: String(bk.preferredDate || '2026-12-10').slice(0, 20),
          time_slot: String(bk.timeSlot || '11:00 AM').slice(0, 30),
          notes: String(bk.notes || '').slice(0, 600),
          status: bk.status || 'pending',
          estimated_total_pkr: Math.max(0, Math.min(500000000, Number(bk.estimatedTotalPkr) || 0)),
          items_count: Math.max(0, Math.min(500, Number(bk.itemsCount) || 0)),
          items_summary: String(bk.itemsSummary || '').slice(0, 1000),
          spec_summary: String(bk.specSummary || '').slice(0, 400),
          owner_id: user.id,
        }));
      if (bkRows.length > 0) {
        const { error } = await supabase.from('bookings').upsert(bkRows, { onConflict: 'id' });
        if (error) throw new Error(error.message);
      }

      const leadRows = leadList
        .slice(0, 80)
        .filter((ld) => ld && ld.id && ld.fullName && ld.email)
        .map((ld) => ({
          id: sanitizeId(ld.id),
          full_name: String(ld.fullName).slice(0, 100),
          email: String(ld.email).slice(0, 120),
          phone: String(ld.phone || '').slice(0, 30),
          company: String(ld.company || '').slice(0, 100),
          message: String(ld.message || '').slice(0, 600),
          interest: String(ld.interest || 'Quick Entry Solar Survey').slice(0, 80),
          owner_id: user.id,
        }));
      if (leadRows.length > 0) {
        const { error } = await supabase.from('leads').upsert(leadRows, { onConflict: 'id' });
        if (error) throw new Error(error.message);
      }

      const qtRows = qtList
        .slice(0, 80)
        .filter((qt) => qt && qt.id && qt.title)
        .map((qt) => ({
          id: sanitizeId(qt.id),
          title: String(qt.title).slice(0, 120),
          recommended_kw: Math.max(0, Math.min(100000, Number(qt.recommendedKw) || 0)),
          connected_watts: Math.max(0, Math.min(100000000, Number(qt.connectedWatts) || 0)),
          panel_count: Math.max(0, Math.min(100000, Number(qt.panelCount) || 0)),
          battery_kwh: Math.max(0, Math.min(100000, Number(qt.batteryKwh) || 0)),
          season_mode: qt.seasonMode === 'winter' ? 'winter' : 'summer',
          estimated_budget_pkr: Math.max(0, Math.min(500000000, Number(qt.estimatedBudgetPkr) || 0)),
          owner_id: user.id,
        }));
      if (qtRows.length > 0) {
        const { error } = await supabase.from('quotes').upsert(qtRows, { onConflict: 'id' });
        if (error) throw new Error(error.message);
      }

      await Promise.all([refreshPublicCatalog(), refreshPrivateData()]);
    } else {
      if (restoredContent) {
        setLocalCmsOverride(restoredContent);
        writeLocalJson(LOCAL_CMS_STORAGE_KEY, restoredContent);
      }
      const nextExtra: LocalExtraRecords = {
        equipment: eqList,
        projects: projList,
        reviews: revList,
        leads: leadList,
        bookings: bkList,
        quotes: qtList,
        media: mediaList,
      };
      setLocalExtra(nextExtra);
      writeLocalJson(LOCAL_EXTRA_STORAGE_KEY, nextExtra);
    }

    return {
      equipmentCount: eqList.length,
      projectsCount: projList.length,
      reviewsCount: revList.length,
      bookingsCount: bkList.length,
      quotesCount: qtList.length,
      mediaCount: mediaList.length,
    };
  };

  return (
    <SupabaseContext.Provider
      value={{
        supabaseConfigured: isSupabaseConfigured,
        supabaseProjectRef,
        schemaMissing,
        user,
        signedInEmail,
        authReady,
        isAdmin,
        isSuperAdmin,
        hasLocalDrafts,
        loadingCatalog,
        siteContent,
        equipment,
        projects,
        reviews,
        leads,
        bookings,
        quotes,
        backupLogs,
        adminEmails,
        accessRequests,
        mediaMap,
        signInWithEmail,
        sendPasswordReset,
        signOutUser,
        addAdminEmail,
        removeAdminEmail,
        submitAdminAccessRequest,
        approveAccessRequest,
        rejectAccessRequest,
        recheckAdminAccess,
        syncLocalDraftsToCloud,
        refreshPublicCatalog,
        refreshPrivateData,
        updateSiteContent,
        saveQuickLead,
        deleteQuickLead,
        saveBooking,
        updateBookingStatus,
        deleteBooking,
        saveQuote,
        deleteQuote,
        upsertEquipment,
        deleteEquipment,
        upsertProject,
        deleteProject,
        upsertReview,
        deleteReview,
        uploadImageAsset,
        exportJsonBackup,
        restoreJsonBackup,
      }}
    >
      {children}
    </SupabaseContext.Provider>
  );
}

export function useSupabase() {
  const ctx = useContext(SupabaseContext);
  if (!ctx) {
    throw new Error('useSupabase must be used within SupabaseProvider');
  }
  return ctx;
}
