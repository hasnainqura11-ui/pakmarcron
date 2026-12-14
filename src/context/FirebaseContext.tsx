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
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, googleProvider, handleFirestoreError, OperationType, storage } from '../firebase';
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
const DEMO_CMS_STORAGE_KEY = 'pakmacron_demo_cms_v2';
const DEMO_CRED_STORAGE_KEY = 'pakmacron_demo_credentials_v1';
const DEMO_SESSION_KEY = 'pakmacron_demo_session_v1';
const DEMO_EXTRA_STORAGE_KEY = 'pakmacron_demo_records_v2';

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

interface DemoExtraRecords {
  equipment: EquipmentProduct[];
  projects: ProjectCase[];
  reviews: GoogleReviewRecord[];
  leads: QuickLeadRecord[];
  bookings: BookingRecord[];
  media: MediaAssetRecord[];
}

const EMPTY_DEMO_EXTRA: DemoExtraRecords = {
  equipment: [],
  projects: [],
  reviews: [],
  leads: [],
  bookings: [],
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

function stripPrivateSiteContentFields(
  content: SiteContentConfig,
  ownerId: string,
  createdAtVal: unknown
) {
  const mergedExtras = {
    ...DEFAULT_PAGE_EXTRAS,
    ...(content.pageExtras || {}),
  };

  return {
    id: 'main',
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
    ownerId,
    createdAt: createdAtVal,
    updatedAt: serverTimestamp(),
  };
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  hasLocalDrafts: boolean;
  demoAuthenticated: boolean;
  demoCredentials: { email: string; password: string };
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
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  signInDemoAdmin: (email: string, password: string) => boolean;
  signOutDemoAdmin: () => void;
  updateDemoCredentials: (email: string, password: string) => void;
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
  ) => Promise<{ imageRef: string; storageMode: 'storage' | 'firestore-media' | 'local-preview' }>;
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

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const autoSeededRef = useRef(false);

  const [demoAuthenticated, setDemoAuthenticated] = useState<boolean>(() =>
    Boolean(readLocalJson<boolean>(DEMO_SESSION_KEY, false))
  );
  const [demoCredentials, setDemoCredentials] = useState<{ email: string; password: string }>(() =>
    readLocalJson(DEMO_CRED_STORAGE_KEY, {
      email: DEFAULT_SITE_CONTENT.demoAdminEmail,
      password: DEFAULT_SITE_CONTENT.demoAdminPassword,
    })
  );
  const [demoExtra, setDemoExtra] = useState<DemoExtraRecords>(() => {
    const raw = readLocalJson<Partial<DemoExtraRecords>>(DEMO_EXTRA_STORAGE_KEY, EMPTY_DEMO_EXTRA);
    return {
      equipment: Array.isArray(raw.equipment) ? raw.equipment : [],
      projects: Array.isArray(raw.projects) ? raw.projects : [],
      reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
      leads: Array.isArray(raw.leads) ? raw.leads : [],
      bookings: Array.isArray(raw.bookings) ? raw.bookings : [],
      media: Array.isArray(raw.media) ? raw.media : [],
    };
  });
  const [localCmsOverride, setLocalCmsOverride] = useState<Partial<SiteContentConfig> | null>(() =>
    readLocalJson<Partial<SiteContentConfig> | null>(DEMO_CMS_STORAGE_KEY, null)
  );

  const [cloudSiteContent, setCloudSiteContent] = useState<Partial<SiteContentConfig> | null>(null);
  const [cloudSiteContentOwner, setCloudSiteContentOwner] = useState<string | null>(null);
  const [cloudSiteContentCreatedAt, setCloudSiteContentCreatedAt] = useState<unknown>(null);

  const [cloudEquipment, setCloudEquipment] = useState<EquipmentProduct[]>([]);
  const [cloudProjects, setCloudProjects] = useState<ProjectCase[]>([]);
  const [cloudReviews, setCloudReviews] = useState<GoogleReviewRecord[]>([]);
  const [cloudLeads, setCloudLeads] = useState<QuickLeadRecord[]>([]);
  const [cloudBookings, setCloudBookings] = useState<BookingRecord[]>([]);
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [backupLogs, setBackupLogs] = useState<BackupLogRecord[]>([]);
  const [adminEmails, setAdminEmails] = useState<AdminEmailRecord[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequestRecord[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetRecord[]>([]);
  const [localMediaAssets, setLocalMediaAssets] = useState<MediaAssetRecord[]>([]);

  const isSuperAdmin = Boolean(
    user && user.emailVerified && isSuperAdminEmail(user.email)
  );

  // Hydrate IndexedDB local media and migrate any legacy localStorage media blobs
  useEffect(() => {
    let active = true;
    void (async () => {
      if (demoExtra.media.length > 0) {
        for (const m of demoExtra.media) {
          await putLocalMedia({
            id: m.id,
            name: m.name,
            dataUrl: m.dataUrl,
            mimeType: m.mimeType,
            sizeBytes: m.sizeBytes,
            ownerId: m.ownerId || 'demo-preview',
          });
        }
        if (active) {
          setDemoExtra((prev) => {
            const next = { ...prev, media: [] };
            writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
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
      demoExtra.equipment.length > 0 ||
      demoExtra.projects.length > 0 ||
      demoExtra.reviews.length > 0 ||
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
      agentTrainingPrompt: rawMergedExtras.agentTrainingPrompt?.includes('Always reply in polite Roman Urdu')
        ? DEFAULT_PAGE_EXTRAS.agentTrainingPrompt
        : rawMergedExtras.agentTrainingPrompt,
    };
    return {
      ...DEFAULT_SITE_CONTENT,
      ...(effectiveCloud || {}),
      ...(localCmsOverride || {}),
      pageExtras: mergedPageExtras,
      demoAdminEmail: demoCredentials.email,
      demoAdminPassword: demoCredentials.password,
    };
  }, [cloudSiteContent, localCmsOverride, demoCredentials]);

  const mediaMap = useMemo(() => {
    const map: Record<string, string> = {};
    demoExtra.media.forEach((m) => {
      map[m.id] = m.dataUrl;
    });
    localMediaAssets.forEach((m) => {
      map[m.id] = m.dataUrl;
    });
    mediaAssets.forEach((m) => {
      map[m.id] = m.dataUrl;
    });
    return map;
  }, [mediaAssets, localMediaAssets, demoExtra.media]);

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
    demoExtra.equipment.forEach((item) => byId.set(item.id, item));
    cloudEquipment.forEach((item) => byId.set(item.id, item));
    const combinedCloud = [...cloudEquipment, ...demoExtra.equipment];
    const customFirst = combinedCloud.filter(
      (c, idx, arr) =>
        !EQUIPMENT_CATALOG.some((d) => d.id === c.id) &&
        arr.findIndex((x) => x.id === c.id) === idx
    );
    const mergedDefaults = visibleDefaults.map((d) => byId.get(d.id)!);
    return [...customFirst, ...mergedDefaults];
  }, [cloudEquipment, demoExtra.equipment, deletedStarterSet]);

  const projects = useMemo(() => {
    const visibleDefaults = PROJECTS.filter((d) => !deletedStarterSet.has(d.id));
    const byId = new Map<string, ProjectCase>();
    visibleDefaults.forEach((p) => byId.set(p.id, normalizeProjectRecord(p)));
    demoExtra.projects
      .filter((p) => !LEGACY_DEMO_PROJECT_IDS.has(p.id) && !deletedStarterSet.has(p.id))
      .forEach((p) => byId.set(p.id, normalizeProjectRecord(p)));
    cloudProjects
      .filter((p) => !LEGACY_DEMO_PROJECT_IDS.has(p.id) && !deletedStarterSet.has(p.id))
      .forEach((p) => byId.set(p.id, normalizeProjectRecord(p)));
    const combinedCloud = [...cloudProjects, ...demoExtra.projects].filter(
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
  }, [cloudProjects, demoExtra.projects, deletedStarterSet]);

  const reviews = useMemo(() => {
    const visibleDefaults = DEFAULT_GOOGLE_REVIEWS.filter((d) => !deletedStarterSet.has(d.id));
    const byId = new Map<string, GoogleReviewRecord>();
    visibleDefaults.forEach((r) => byId.set(r.id, r));
    demoExtra.reviews
      .filter((r) => !LEGACY_DEMO_REVIEW_IDS.has(r.id) && !deletedStarterSet.has(r.id))
      .forEach((r) => byId.set(r.id, r));
    cloudReviews
      .filter((r) => !LEGACY_DEMO_REVIEW_IDS.has(r.id) && !deletedStarterSet.has(r.id))
      .forEach((r) => byId.set(r.id, r));
    const combinedCloud = [...cloudReviews, ...demoExtra.reviews].filter(
      (c) => !LEGACY_DEMO_REVIEW_IDS.has(c.id) && !deletedStarterSet.has(c.id)
    );
    const customFirst = combinedCloud.filter(
      (c, idx, arr) =>
        !DEFAULT_GOOGLE_REVIEWS.some((d) => d.id === c.id) &&
        arr.findIndex((x) => x.id === c.id) === idx
    );
    const mergedDefaults = visibleDefaults.map((d) => byId.get(d.id)!);
    return [...customFirst, ...mergedDefaults];
  }, [cloudReviews, demoExtra.reviews, deletedStarterSet]);

  const leads = useMemo(() => {
    const map = new Map<string, QuickLeadRecord>();
    demoExtra.leads.forEach((l) => map.set(l.id, l));
    cloudLeads.forEach((l) => map.set(l.id, l));
    return Array.from(map.values());
  }, [cloudLeads, demoExtra.leads]);

  const bookings = useMemo(() => {
    const map = new Map<string, BookingRecord>();
    demoExtra.bookings.forEach((b) => map.set(b.id, b));
    cloudBookings.forEach((b) => map.set(b.id, b));
    return Array.from(map.values());
  }, [cloudBookings, demoExtra.bookings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        const lowerEmail = (currentUser.email || '').trim().toLowerCase();
        if (isSuperAdminEmail(lowerEmail)) {
          setIsAdmin(true);
        } else {
          try {
            const [adminDoc, emailDoc] = await Promise.all([
              getDoc(doc(db, 'admins', currentUser.uid)).catch(() => null),
              lowerEmail ? getDoc(doc(db, 'adminEmails', lowerEmail)).catch(() => null) : Promise.resolve(null),
            ]);
            const granted = Boolean(adminDoc?.exists() || emailDoc?.exists());
            setIsAdmin(granted);

            if (
              !granted &&
              lowerEmail &&
              typeof window !== 'undefined' &&
              window.location.pathname.startsWith('/admin')
            ) {
              try {
                const reqRef = doc(db, 'accessRequests', lowerEmail);
                const existingReq = await getDoc(reqRef).catch(() => null);
                const domain = (window.location.hostname || 'unknown').slice(0, 120);
                const displayName = (currentUser.displayName || lowerEmail.split('@')[0] || 'Client').slice(0, 100);
                if (existingReq?.exists()) {
                  const prevNote = String(existingReq.data()?.note || 'Signed in at /admin');
                  await updateDoc(reqRef, {
                    displayName,
                    uid: currentUser.uid,
                    domain,
                    note: prevNote.slice(0, 300),
                    status: 'pending',
                    updatedAt: serverTimestamp(),
                  });
                } else {
                  await setDoc(reqRef, {
                    email: lowerEmail,
                    displayName,
                    uid: currentUser.uid,
                    domain,
                    note: 'Signed in at /admin login page',
                    status: 'pending',
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                  });
                }
              } catch {
                // Non-blocking audit log
              }
            }
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshPublicCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [eqSnap, projSnap, revSnap, mediaSnap, siteSnap] = await Promise.all([
        getDocs(query(collection(db, 'equipment'), orderBy('updatedAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'projects'), orderBy('updatedAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'reviews'), orderBy('updatedAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'media'), orderBy('updatedAt', 'desc'), limit(150))),
        getDoc(doc(db, 'siteContent', 'main')),
      ]);

      setCloudEquipment(eqSnap.docs.map((d) => d.data() as EquipmentProduct));
      setCloudProjects(projSnap.docs.map((d) => d.data() as ProjectCase));
      setCloudReviews(revSnap.docs.map((d) => d.data() as GoogleReviewRecord));
      setMediaAssets(mediaSnap.docs.map((d) => d.data() as MediaAssetRecord));
      if (siteSnap.exists()) {
        const data = siteSnap.data() as Record<string, unknown>;
        setCloudSiteContent(data as Partial<SiteContentConfig>);
        setCloudSiteContentOwner(String(data.ownerId || ''));
        setCloudSiteContentCreatedAt(data.createdAt || null);
      }
    } catch (error) {
      console.warn('Public catalog sync note:', error);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  const refreshPrivateData = useCallback(async () => {
    if (!authReady || !user || !user.emailVerified) {
      setCloudBookings([]);
      setCloudLeads([]);
      setQuotes([]);
      setBackupLogs([]);
      return;
    }

    try {
      const bookingsQuery = isAdmin
        ? query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(100))
        : query(
            collection(db, 'bookings'),
            where('ownerId', '==', user.uid),
            orderBy('createdAt', 'desc'),
            limit(50)
          );

      const quotesQuery = isAdmin
        ? query(collection(db, 'quotes'), orderBy('createdAt', 'desc'), limit(100))
        : query(
            collection(db, 'quotes'),
            where('ownerId', '==', user.uid),
            orderBy('createdAt', 'desc'),
            limit(50)
          );

      const [bSnap, qSnap] = await Promise.all([
        getDocs(bookingsQuery),
        getDocs(quotesQuery),
      ]);

      setCloudBookings(bSnap.docs.map((d) => d.data() as BookingRecord));
      setQuotes(qSnap.docs.map((d) => d.data() as QuoteRecord));

      if (isAdmin) {
        const [bkSnap, leadSnap] = await Promise.all([
          getDocs(query(collection(db, 'backups'), orderBy('createdAt', 'desc'), limit(25))),
          getDocs(query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(100))),
        ]);
        setBackupLogs(bkSnap.docs.map((d) => d.data() as BackupLogRecord));
        setCloudLeads(leadSnap.docs.map((d) => d.data() as QuickLeadRecord));

        if (isSuperAdminEmail(user.email)) {
          try {
            const [aeSnap, arSnap] = await Promise.all([
              getDocs(query(collection(db, 'adminEmails'), limit(50))),
              getDocs(query(collection(db, 'accessRequests'), limit(50))),
            ]);
            setAdminEmails(aeSnap.docs.map((d) => d.data() as AdminEmailRecord));
            setAccessRequests(arSnap.docs.map((d) => d.data() as AccessRequestRecord));
          } catch {
            setAdminEmails([]);
            setAccessRequests([]);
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
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  useEffect(() => {
    if (authReady) {
      void refreshPrivateData();
    }
  }, [authReady, user, isAdmin, refreshPrivateData]);

  // Silent background auto-seed of missing CMS / starter catalog once when Google Admin connects
  useEffect(() => {
    if (!authReady || !isAdmin || !user?.emailVerified || loadingCatalog || autoSeededRef.current) {
      return;
    }
    autoSeededRef.current = true;
    const silentSync = async () => {
      try {
        let count = 0;
        const batch = writeBatch(db);

        EQUIPMENT_CATALOG.forEach((item) => {
          if (!cloudEquipmentIds.has(item.id) && !deletedStarterSet.has(item.id)) {
            batch.set(doc(db, 'equipment', item.id), {
              ...item,
              ownerId: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            count += 1;
          }
        });

        PROJECTS.forEach((proj) => {
          if (!cloudProjectIds.has(proj.id) && !deletedStarterSet.has(proj.id)) {
            const norm = normalizeProjectRecord(proj);
            batch.set(doc(db, 'projects', proj.id), {
              ...norm,
              ownerId: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            count += 1;
          }
        });

        DEFAULT_GOOGLE_REVIEWS.forEach((rev) => {
          if (!cloudReviewIds.has(rev.id) && !deletedStarterSet.has(rev.id)) {
            batch.set(doc(db, 'reviews', rev.id), {
              ...rev,
              ownerId: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            count += 1;
          }
        });

        if (!cloudSiteContentOwner) {
          batch.set(
            doc(db, 'siteContent', 'main'),
            stripPrivateSiteContentFields(siteContent, user.uid, serverTimestamp())
          );
          count += 1;
        }

        if (count > 0) {
          await batch.commit();
          await refreshPublicCatalog();
        }
      } catch {
        // fail silently in background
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
    siteContent,
    refreshPublicCatalog,
  ]);

  const signInWithGoogle = async (): Promise<User | null> => {
    const cred = await signInWithPopup(auth, googleProvider);
    return cred.user;
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  const signInDemoAdmin = (email: string, password: string): boolean => {
    const match =
      email.trim().toLowerCase() === demoCredentials.email.trim().toLowerCase() &&
      password === demoCredentials.password;
    if (match) {
      setDemoAuthenticated(true);
      writeLocalJson(DEMO_SESSION_KEY, true);
    }
    return match;
  };

  const signOutDemoAdmin = () => {
    setDemoAuthenticated(false);
    writeLocalJson(DEMO_SESSION_KEY, false);
  };

  const updateDemoCredentials = (email: string, password: string) => {
    const next = {
      email: email.trim() || 'admin@pakmacron.pk',
      password: password || 'PakMacron@2026',
    };
    setDemoCredentials(next);
    writeLocalJson(DEMO_CRED_STORAGE_KEY, next);
  };

  const addAdminEmail = async (email: string, label?: string) => {
    const current = auth.currentUser;
    const cleanEmail = email.trim().toLowerCase().slice(0, 120);
    if (!current || !current.emailVerified || !isSuperAdminEmail(current.email)) {
      throw new Error('Only a primary super-admin Google account can authorize client Gmail addresses.');
    }
    if (!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail)) {
      throw new Error('Please enter a valid Google email address.');
    }
    try {
      await setDoc(doc(db, 'adminEmails', cleanEmail), {
        email: cleanEmail,
        label: (label || 'Client Admin').trim().slice(0, 80),
        role: 'admin',
        addedBy: current.uid,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'accessRequests', cleanEmail), {
        status: 'approved',
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
      await refreshPrivateData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `adminEmails/${cleanEmail}`);
    }
  };

  const removeAdminEmail = async (email: string) => {
    const current = auth.currentUser;
    const cleanEmail = email.trim().toLowerCase();
    if (!current || !current.emailVerified || !isSuperAdminEmail(current.email)) {
      throw new Error('Only a primary super-admin Google account can revoke client admin access.');
    }
    try {
      await deleteDoc(doc(db, 'adminEmails', cleanEmail));
      await refreshPrivateData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `adminEmails/${cleanEmail}`);
    }
  };

  const submitAdminAccessRequest = async (note?: string) => {
    const current = auth.currentUser;
    const cleanEmail = (current?.email || '').trim().toLowerCase().slice(0, 120);
    if (!current || !current.emailVerified || !cleanEmail) {
      throw new Error('Please sign in with your Google account first.');
    }
    const reqRef = doc(db, 'accessRequests', cleanEmail);
    const domain =
      typeof window !== 'undefined' ? (window.location.hostname || 'unknown').slice(0, 120) : 'web';
    const displayName = (current.displayName || cleanEmail.split('@')[0] || 'Client').slice(0, 100);
    const cleanNote = (note || 'Requested admin edit access').trim().slice(0, 300);
    const existingSnap = await getDoc(reqRef).catch(() => null);
    if (existingSnap?.exists()) {
      await updateDoc(reqRef, {
        displayName,
        uid: current.uid,
        domain,
        note: cleanNote,
        status: 'pending',
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(reqRef, {
        email: cleanEmail,
        displayName,
        uid: current.uid,
        domain,
        note: cleanNote,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  };

  const approveAccessRequest = async (req: AccessRequestRecord) => {
    await addAdminEmail(req.email, req.displayName || 'Client Admin');
  };

  const rejectAccessRequest = async (email: string) => {
    const current = auth.currentUser;
    const cleanEmail = email.trim().toLowerCase();
    if (!current || !current.emailVerified || !isSuperAdminEmail(current.email)) {
      throw new Error('Only a primary super-admin Google account can manage access requests.');
    }
    try {
      await deleteDoc(doc(db, 'accessRequests', cleanEmail));
      await refreshPrivateData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `accessRequests/${cleanEmail}`);
    }
  };

  const recheckAdminAccess = async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current || !current.emailVerified) {
      setIsAdmin(false);
      return false;
    }
    const lowerEmail = (current.email || '').trim().toLowerCase();
    if (isSuperAdminEmail(lowerEmail)) {
      setIsAdmin(true);
      await refreshPublicCatalog();
      return true;
    }
    try {
      const [adminDoc, emailDoc] = await Promise.all([
        getDoc(doc(db, 'admins', current.uid)).catch(() => null),
        lowerEmail ? getDoc(doc(db, 'adminEmails', lowerEmail)).catch(() => null) : Promise.resolve(null),
      ]);
      const granted = Boolean(adminDoc?.exists() || emailDoc?.exists());
      setIsAdmin(granted);
      if (granted) {
        await refreshPublicCatalog();
      }
      return granted;
    } catch {
      return false;
    }
  };

  const updateSiteContent = async (nextContent: SiteContentConfig): Promise<'cloud' | 'local'> => {
    const current = auth.currentUser;
    if (current && current.emailVerified && isAdmin) {
      const hasExisting = Boolean(cloudSiteContentOwner);
      const docPayload = stripPrivateSiteContentFields(
        nextContent,
        hasExisting && cloudSiteContentOwner ? cloudSiteContentOwner : current.uid,
        hasExisting && cloudSiteContentCreatedAt ? cloudSiteContentCreatedAt : serverTimestamp()
      );
      try {
        await setDoc(doc(db, 'siteContent', 'main'), docPayload);
        setCloudSiteContent(nextContent);
        setCloudSiteContentOwner(docPayload.ownerId);
        setLocalCmsOverride(null);
        localStorage.removeItem(DEMO_CMS_STORAGE_KEY);
        await refreshPublicCatalog();
        return 'cloud';
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'siteContent/main');
      }
    }

    const cleanOverride = { ...nextContent };
    setLocalCmsOverride(cleanOverride);
    writeLocalJson(DEMO_CMS_STORAGE_KEY, cleanOverride);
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
    const current = auth.currentUser;
    const ownerId = current && current.emailVerified ? current.uid : 'public-guest';
    const id = sanitizeId(`ld-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
    const cleanCompany = (payload.company || '').trim().slice(0, 100);
    const cleanPhone = (payload.phone || '').trim().slice(0, 30);
    const cleanMessage = (payload.message || '').trim().slice(0, 600);
    const record = {
      id,
      fullName: payload.fullName.trim().slice(0, 100),
      email: payload.email.trim().slice(0, 120),
      phone: cleanPhone,
      company: cleanCompany,
      message: cleanMessage,
      interest: (payload.interest || cleanCompany || 'Solar Inquiry').slice(0, 80),
      ownerId,
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'leads', id), record);
      setDemoExtra((prev) => {
        const next = {
          ...prev,
          leads: [{ ...record, createdAt: new Date().toISOString() }, ...prev.leads],
        };
        writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
        return next;
      });
      if (current && current.emailVerified && isAdmin) {
        await refreshPrivateData();
      }
      return { ...record };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `leads/${id}`);
    }
  };

  const deleteQuickLead = async (leadId: string) => {
    const current = auth.currentUser;
    if (current && current.emailVerified && isAdmin) {
      try {
        await deleteDoc(doc(db, 'leads', leadId));
        await refreshPrivateData();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `leads/${leadId}`);
      }
    }
    setDemoExtra((prev) => {
      const next = {
        ...prev,
        leads: prev.leads.filter((l) => l.id !== leadId),
      };
      writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const saveBooking = async (
    payload: Omit<BookingRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'status'>
  ): Promise<BookingRecord> => {
    const current = auth.currentUser;
    const ownerId = current && current.emailVerified ? current.uid : 'public-guest';

    const id = sanitizeId(`bk-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
    const record = {
      id,
      refCode: payload.refCode.slice(0, 32),
      fullName: payload.fullName.trim().slice(0, 100),
      phone: payload.phone.trim().slice(0, 30),
      serviceType: payload.serviceType.slice(0, 80),
      area: payload.area.slice(0, 100),
      preferredDate: payload.preferredDate.slice(0, 20),
      timeSlot: payload.timeSlot.slice(0, 30),
      notes: (payload.notes || '').slice(0, 600),
      status: 'pending' as const,
      estimatedTotalPkr: Math.max(0, Math.min(500000000, Number(payload.estimatedTotalPkr) || 0)),
      itemsCount: Math.max(0, Math.min(500, Number(payload.itemsCount) || 0)),
      itemsSummary: (payload.itemsSummary || '').slice(0, 1000),
      specSummary: (payload.specSummary || '').slice(0, 400),
      ownerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'bookings', id), record);
      setDemoExtra((prev) => {
        const next = {
          ...prev,
          bookings: [{ ...record, createdAt: new Date().toISOString() }, ...prev.bookings],
        };
        writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
        return next;
      });
      if (current && current.emailVerified) {
        await refreshPrivateData();
      }
      return { ...record };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `bookings/${id}`);
    }
  };

  const updateBookingStatus = async (
    bookingId: string,
    status: BookingRecord['status'],
    notes?: string
  ) => {
    const current = auth.currentUser;
    if (current && current.emailVerified && isAdmin) {
      try {
        const updates: Record<string, unknown> = {
          status,
          updatedAt: serverTimestamp(),
        };
        if (notes !== undefined) {
          updates.notes = notes.slice(0, 600);
        }
        await updateDoc(doc(db, 'bookings', bookingId), updates);
        await refreshPrivateData();
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
      }
    }

    setDemoExtra((prev) => {
      const next = {
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
      };
      writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const deleteBooking = async (bookingId: string) => {
    const current = auth.currentUser;
    if (current && current.emailVerified && isAdmin) {
      try {
        await deleteDoc(doc(db, 'bookings', bookingId));
        await refreshPrivateData();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `bookings/${bookingId}`);
      }
    }

    setDemoExtra((prev) => {
      const next = {
        ...prev,
        bookings: prev.bookings.filter((b) => b.id !== bookingId),
      };
      writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const saveQuote = async (
    payload: Omit<QuoteRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ): Promise<QuoteRecord> => {
    const current = auth.currentUser;
    if (!current || !current.emailVerified) {
      throw new Error('Please sign in with Google to save calculator quotes.');
    }
    const id = sanitizeId(`qt-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
    const record = {
      id,
      title: payload.title.trim().slice(0, 120),
      recommendedKw: Math.max(0, Math.min(100000, Number(payload.recommendedKw) || 0)),
      connectedWatts: Math.max(0, Math.min(100000000, Number(payload.connectedWatts) || 0)),
      panelCount: Math.max(0, Math.min(100000, Number(payload.panelCount) || 0)),
      batteryKwh: Math.max(0, Math.min(100000, Number(payload.batteryKwh) || 0)),
      seasonMode: payload.seasonMode,
      estimatedBudgetPkr: Math.max(0, Math.min(500000000, Number(payload.estimatedBudgetPkr) || 0)),
      ownerId: current.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'quotes', id), record);
      await refreshPrivateData();
      return { ...record };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `quotes/${id}`);
    }
  };

  const deleteQuote = async (quoteId: string) => {
    try {
      await deleteDoc(doc(db, 'quotes', quoteId));
      await refreshPrivateData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `quotes/${quoteId}`);
    }
  };

  const upsertEquipment = async (item: EquipmentProduct): Promise<'cloud' | 'local'> => {
    const current = auth.currentUser;
    const id = sanitizeId(item.id);
    if (current && current.emailVerified && isAdmin) {
      const existsInCloud = cloudEquipmentIds.has(id);
      try {
        if (existsInCloud) {
          await updateDoc(doc(db, 'equipment', id), {
            name: item.name.trim().slice(0, 120),
            category: item.category,
            brand: item.brand.trim().slice(0, 60),
            specHighlight: item.specHighlight.trim().slice(0, 160),
            warranty: item.warranty.trim().slice(0, 80),
            pricePkr: Math.max(0, Math.min(100000000, Number(item.pricePkr) || 0)),
            unitLabel: item.unitLabel.trim().slice(0, 40),
            description: item.description.trim().slice(0, 600),
            image: item.image.trim().slice(0, 500),
            inStock: Boolean(item.inStock),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'equipment', id), {
            id,
            name: item.name.trim().slice(0, 120),
            category: item.category,
            brand: item.brand.trim().slice(0, 60),
            specHighlight: item.specHighlight.trim().slice(0, 160),
            warranty: item.warranty.trim().slice(0, 80),
            pricePkr: Math.max(0, Math.min(100000000, Number(item.pricePkr) || 0)),
            unitLabel: item.unitLabel.trim().slice(0, 40),
            description: item.description.trim().slice(0, 600),
            image: item.image.trim().slice(0, 500),
            inStock: Boolean(item.inStock),
            ownerId: current.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshPublicCatalog();
        return 'cloud';
      } catch (error) {
        handleFirestoreError(
          error,
          existsInCloud ? OperationType.UPDATE : OperationType.CREATE,
          `equipment/${id}`
        );
      }
    }

    setDemoExtra((prev) => {
      const nextEq = [...prev.equipment.filter((x) => x.id !== id), { ...item, id }];
      const next = { ...prev, equipment: nextEq };
      writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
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
    const current = auth.currentUser;
    if (current && current.emailVerified && isAdmin && cloudEquipmentIds.has(id)) {
      try {
        await deleteDoc(doc(db, 'equipment', id));
        await refreshPublicCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `equipment/${id}`);
      }
    }
    if (EQUIPMENT_CATALOG.some((item) => item.id === id)) {
      await markStarterIdDeleted(id);
    }
    setDemoExtra((prev) => {
      const next = { ...prev, equipment: prev.equipment.filter((x) => x.id !== id) };
      writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const upsertProject = async (item: ProjectCase): Promise<'cloud' | 'local'> => {
    const current = auth.currentUser;
    const id = sanitizeId(item.id);
    const norm = normalizeProjectRecord({ ...item, id });
    if (current && current.emailVerified && isAdmin) {
      const existsInCloud = cloudProjectIds.has(id);
      try {
        if (existsInCloud) {
          await updateDoc(doc(db, 'projects', id), {
            title: norm.title,
            location: norm.location,
            sector: norm.sector,
            status: norm.status || 'Completed',
            capacityKw: norm.capacityKw,
            storageKwh: norm.storageKwh,
            annualMwh: norm.annualMwh,
            savingsNote: norm.savingsNote,
            fullDescription: norm.fullDescription || '',
            year: norm.year,
            completionDate: norm.completionDate || '',
            image: norm.image,
            galleryImages: norm.galleryImages || [],
            clientReviewAuthor: norm.clientReviewAuthor || '',
            clientReviewQuote: norm.clientReviewQuote || '',
            clientReviewRating: norm.clientReviewRating || 0,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'projects', id), {
            ...norm,
            status: norm.status || 'Completed',
            fullDescription: norm.fullDescription || '',
            completionDate: norm.completionDate || '',
            galleryImages: norm.galleryImages || [],
            clientReviewAuthor: norm.clientReviewAuthor || '',
            clientReviewQuote: norm.clientReviewQuote || '',
            clientReviewRating: norm.clientReviewRating || 0,
            ownerId: current.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshPublicCatalog();
        return 'cloud';
      } catch (error) {
        handleFirestoreError(
          error,
          existsInCloud ? OperationType.UPDATE : OperationType.CREATE,
          `projects/${id}`
        );
      }
    }

    setDemoExtra((prev) => {
      const nextProj = [...prev.projects.filter((x) => x.id !== id), norm];
      const next = { ...prev, projects: nextProj };
      writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
      return next;
    });
    return 'local';
  };

  const deleteProject = async (id: string) => {
    const current = auth.currentUser;
    if (current && current.emailVerified && isAdmin && cloudProjectIds.has(id)) {
      try {
        await deleteDoc(doc(db, 'projects', id));
        await refreshPublicCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      }
    }
    if (PROJECTS.some((item) => item.id === id)) {
      await markStarterIdDeleted(id);
    }
    setDemoExtra((prev) => {
      const next = { ...prev, projects: prev.projects.filter((x) => x.id !== id) };
      writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const upsertReview = async (item: GoogleReviewRecord): Promise<'cloud' | 'local'> => {
    const current = auth.currentUser;
    const id = sanitizeId(item.id);
    if (current && current.emailVerified && isAdmin) {
      const existsInCloud = cloudReviewIds.has(id);
      try {
        if (existsInCloud) {
          await updateDoc(doc(db, 'reviews', id), {
            name: item.name.trim().slice(0, 100),
            location: item.location.trim().slice(0, 100),
            rating: Math.max(1, Math.min(5, Number(item.rating) || 5)),
            quote: item.quote.trim().slice(0, 500),
            dateLabel: item.dateLabel.trim().slice(0, 60),
            reviewUrl: item.reviewUrl.trim().slice(0, 500),
            visible: Boolean(item.visible),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'reviews', id), {
            id,
            name: item.name.trim().slice(0, 100),
            location: item.location.trim().slice(0, 100),
            rating: Math.max(1, Math.min(5, Number(item.rating) || 5)),
            quote: item.quote.trim().slice(0, 500),
            dateLabel: item.dateLabel.trim().slice(0, 60),
            reviewUrl: item.reviewUrl.trim().slice(0, 500),
            visible: Boolean(item.visible),
            ownerId: current.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshPublicCatalog();
        return 'cloud';
      } catch (error) {
        handleFirestoreError(
          error,
          existsInCloud ? OperationType.UPDATE : OperationType.CREATE,
          `reviews/${id}`
        );
      }
    }

    setDemoExtra((prev) => {
      const nextRev = [...prev.reviews.filter((x) => x.id !== id), { ...item, id }];
      const next = { ...prev, reviews: nextRev };
      writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
      return next;
    });
    return 'local';
  };

  const deleteReview = async (id: string) => {
    const current = auth.currentUser;
    if (current && current.emailVerified && isAdmin && cloudReviewIds.has(id)) {
      try {
        await deleteDoc(doc(db, 'reviews', id));
        await refreshPublicCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
      }
    }
    if (DEFAULT_GOOGLE_REVIEWS.some((item) => item.id === id)) {
      await markStarterIdDeleted(id);
    }
    setDemoExtra((prev) => {
      const next = { ...prev, reviews: prev.reviews.filter((x) => x.id !== id) };
      writeLocalJson(DEMO_EXTRA_STORAGE_KEY, next);
      return next;
    });
  };

  const uploadImageAsset = async (
    file: File,
    label?: string
  ): Promise<{ imageRef: string; storageMode: 'storage' | 'firestore-media' | 'local-preview' }> => {
    const { blob, dataUrl, mimeType } = await compressImageToWebp(file);
    const mediaId = sanitizeId(`img-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
    const cleanName = (label || file.name || 'solar-image').slice(0, 120);

    const current = auth.currentUser;
    if (current && current.emailVerified && isAdmin) {
      try {
        const storageRef = ref(storage, `pak-macron-media/${mediaId}.webp`);
        const downloadUrl = await Promise.race([
          (async () => {
            await uploadBytes(storageRef, blob, { contentType: mimeType });
            return await getDownloadURL(storageRef);
          })(),
          new Promise<never>((_, reject) =>
            window.setTimeout(() => reject(new Error('Storage upload timeout')), 4500)
          ),
        ]);
        return { imageRef: downloadUrl.slice(0, 500), storageMode: 'storage' };
      } catch {
        try {
          const mediaDoc: MediaAssetRecord = {
            id: mediaId,
            name: cleanName,
            dataUrl,
            mimeType,
            sizeBytes: dataUrl.length,
            ownerId: current.uid,
          };
          await setDoc(doc(db, 'media', mediaId), {
            ...mediaDoc,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setMediaAssets((prev) => [mediaDoc, ...prev.filter((m) => m.id !== mediaId)]);
          return { imageRef: `#media:${mediaId}`, storageMode: 'firestore-media' };
        } catch (fsErr) {
          handleFirestoreError(fsErr, OperationType.CREATE, `media/${mediaId}`);
        }
      }
    }

    const localMedia: MediaAssetRecord = {
      id: mediaId,
      name: cleanName,
      dataUrl,
      mimeType,
      sizeBytes: dataUrl.length,
      ownerId: 'demo-preview',
    };
    await putLocalMedia(localMedia);
    setLocalMediaAssets((prev) => [localMedia, ...prev.filter((m) => m.id !== mediaId)]);
    return { imageRef: `#media:${mediaId}`, storageMode: 'local-preview' };
  };

  const syncLocalDraftsToCloud = async (): Promise<{ syncedItems: number }> => {
    const current = auth.currentUser;
    if (!current || !current.emailVerified || !isAdmin) {
      throw new Error('Sign in with an authorized Google admin account first.');
    }

    let syncedItems = 0;
    const allLocalMedia = [...localMediaAssets, ...demoExtra.media].filter(
      (m, i, arr) => m && m.id && m.dataUrl && arr.findIndex((x) => x.id === m.id) === i
    );

    for (const m of allLocalMedia) {
      if (m.dataUrl.length <= 400000) {
        const id = sanitizeId(m.id);
        await setDoc(doc(db, 'media', id), {
          id,
          name: String(m.name || 'uploaded-image').slice(0, 120),
          dataUrl: m.dataUrl,
          mimeType: String(m.mimeType || 'image/webp').slice(0, 40),
          sizeBytes: Math.min(400000, Math.max(10, m.dataUrl.length)),
          ownerId: current.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        syncedItems++;
      }
    }

    if (localCmsOverride) {
      await updateSiteContent(siteContent);
      syncedItems++;
    }

    for (const eq of demoExtra.equipment) {
      await upsertEquipment(eq);
      syncedItems++;
    }
    for (const pr of demoExtra.projects) {
      await upsertProject(pr);
      syncedItems++;
    }
    for (const rv of demoExtra.reviews) {
      await upsertReview(rv);
      syncedItems++;
    }

    await clearAllLocalMedia();
    setLocalMediaAssets([]);
    setLocalCmsOverride(null);
    localStorage.removeItem(DEMO_CMS_STORAGE_KEY);
    setDemoExtra(EMPTY_DEMO_EXTRA);
    writeLocalJson(DEMO_EXTRA_STORAGE_KEY, EMPTY_DEMO_EXTRA);
    await refreshPublicCatalog();
    return { syncedItems };
  };

  const exportJsonBackup = async (): Promise<PakMacronBackupFile> => {
    const allMedia = [...mediaAssets, ...localMediaAssets, ...demoExtra.media].filter(
      (m, i, arr) => arr.findIndex((x) => x.id === m.id) === i
    );
    const cleanSiteContent = {
      ...siteContent,
      demoAdminEmail: '',
      demoAdminPassword: '',
    };

    const backup: PakMacronBackupFile = {
      app: 'Pak Macron Engineering Services Pvt. Ltd.',
      version: '3.0',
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

    const current = auth.currentUser;
    if (current && current.emailVerified && isAdmin) {
      const logId = sanitizeId(`bkp-${Date.now()}`);
      try {
        await setDoc(doc(db, 'backups', logId), {
          id: logId,
          label: `Full Snapshot (${new Date().toLocaleDateString()})`,
          recordCount: totalRecords,
          exportedBy: (current.email || 'admin').slice(0, 120),
          ownerId: current.uid,
          createdAt: serverTimestamp(),
        });
        await refreshPrivateData();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `backups/${logId}`);
      }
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

    const current = auth.currentUser;
    if (current && current.emailVerified && isAdmin) {
      const batch = writeBatch(db);
      let ops = 0;

      for (const m of mediaList.slice(0, 80)) {
        if (m && m.id && m.dataUrl && m.dataUrl.length <= 400000) {
          const id = sanitizeId(m.id);
          batch.set(doc(db, 'media', id), {
            id,
            name: String(m.name || 'restored-image').slice(0, 120),
            dataUrl: String(m.dataUrl),
            mimeType: String(m.mimeType || 'image/webp').slice(0, 40),
            sizeBytes: Math.min(400000, Math.max(10, Number(m.sizeBytes) || m.dataUrl.length)),
            ownerId: current.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          ops++;
        }
      }

      for (const eq of eqList.slice(0, 80)) {
        if (eq && eq.id && eq.name) {
          const id = sanitizeId(eq.id);
          batch.set(doc(db, 'equipment', id), {
            id,
            name: String(eq.name).slice(0, 120),
            category: eq.category || 'Solar Panels',
            brand: String(eq.brand || 'Tier-1').slice(0, 60),
            specHighlight: String(eq.specHighlight || 'Standard Spec').slice(0, 160),
            warranty: String(eq.warranty || '1 Year').slice(0, 80),
            pricePkr: Math.max(0, Math.min(100000000, Number(eq.pricePkr) || 0)),
            unitLabel: String(eq.unitLabel || 'per unit').slice(0, 40),
            description: String(eq.description || 'Solar equipment').slice(0, 600),
            image: String(
              eq.image || '/src/assets/images/solar_equipment_showroom_1796466263101.jpg'
            ).slice(0, 500),
            inStock: Boolean(eq.inStock ?? true),
            ownerId: current.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          ops++;
        }
      }

      for (const pr of projList.slice(0, 80)) {
        if (pr && pr.id && pr.title) {
          const id = sanitizeId(pr.id);
          const norm = normalizeProjectRecord({ ...pr, id });
          batch.set(doc(db, 'projects', id), {
            ...norm,
            status: norm.status || 'Completed',
            fullDescription: norm.fullDescription || '',
            completionDate: norm.completionDate || '',
            galleryImages: norm.galleryImages || [],
            clientReviewAuthor: norm.clientReviewAuthor || '',
            clientReviewQuote: norm.clientReviewQuote || '',
            clientReviewRating: norm.clientReviewRating || 0,
            ownerId: current.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          ops++;
        }
      }

      for (const rv of revList.slice(0, 50)) {
        if (rv && rv.id && rv.name && rv.quote) {
          const id = sanitizeId(rv.id);
          batch.set(doc(db, 'reviews', id), {
            id,
            name: String(rv.name).slice(0, 100),
            location: String(rv.location || 'Skardu').slice(0, 100),
            rating: Math.max(1, Math.min(5, Number(rv.rating) || 5)),
            quote: String(rv.quote).slice(0, 500),
            dateLabel: String(rv.dateLabel || 'Verified Google Maps Review').slice(0, 60),
            reviewUrl: String(rv.reviewUrl || DEFAULT_SITE_CONTENT.googleMapsUrl).slice(0, 500),
            visible: Boolean(rv.visible ?? true),
            ownerId: current.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          ops++;
        }
      }

      if (restoredContent && restoredContent.companyName) {
        const mergedCms = {
          ...DEFAULT_SITE_CONTENT,
          ...restoredContent,
          pageExtras: {
            ...DEFAULT_PAGE_EXTRAS,
            ...(restoredContent.pageExtras || {}),
          },
        };
        batch.set(
          doc(db, 'siteContent', 'main'),
          stripPrivateSiteContentFields(
            mergedCms,
            cloudSiteContentOwner || current.uid,
            cloudSiteContentCreatedAt || serverTimestamp()
          )
        );
        ops++;
      }

      for (const bk of bkList.slice(0, 80)) {
        if (bk && bk.id && bk.fullName) {
          const id = sanitizeId(bk.id);
          batch.set(doc(db, 'bookings', id), {
            id,
            refCode: String(bk.refCode || 'PM-RST').slice(0, 32),
            fullName: String(bk.fullName).slice(0, 100),
            phone: String(bk.phone || '03422900942').slice(0, 30),
            serviceType: String(bk.serviceType || 'Residential Solar PV Installation').slice(0, 80),
            area: String(bk.area || 'Skardu').slice(0, 100),
            preferredDate: String(bk.preferredDate || '2026-12-10').slice(0, 20),
            timeSlot: String(bk.timeSlot || '11:00 AM').slice(0, 30),
            notes: String(bk.notes || '').slice(0, 600),
            status: bk.status || 'pending',
            estimatedTotalPkr: Math.max(0, Math.min(500000000, Number(bk.estimatedTotalPkr) || 0)),
            itemsCount: Math.max(0, Math.min(500, Number(bk.itemsCount) || 0)),
            itemsSummary: String(bk.itemsSummary || '').slice(0, 1000),
            specSummary: String(bk.specSummary || '').slice(0, 400),
            ownerId: current.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          ops++;
        }
      }

      for (const ld of leadList.slice(0, 80)) {
        if (ld && ld.id && ld.fullName && ld.email) {
          const id = sanitizeId(ld.id);
          batch.set(doc(db, 'leads', id), {
            id,
            fullName: String(ld.fullName).slice(0, 100),
            email: String(ld.email).slice(0, 120),
            interest: String(ld.interest || 'Quick Entry Solar Survey').slice(0, 80),
            ownerId: current.uid,
            createdAt: serverTimestamp(),
          });
          ops++;
        }
      }

      for (const qt of qtList.slice(0, 80)) {
        if (qt && qt.id && qt.title) {
          const id = sanitizeId(qt.id);
          batch.set(doc(db, 'quotes', id), {
            id,
            title: String(qt.title).slice(0, 120),
            recommendedKw: Math.max(0, Math.min(100000, Number(qt.recommendedKw) || 0)),
            connectedWatts: Math.max(0, Math.min(100000000, Number(qt.connectedWatts) || 0)),
            panelCount: Math.max(0, Math.min(100000, Number(qt.panelCount) || 0)),
            batteryKwh: Math.max(0, Math.min(100000, Number(qt.batteryKwh) || 0)),
            seasonMode: qt.seasonMode === 'winter' ? 'winter' : 'summer',
            estimatedBudgetPkr: Math.max(0, Math.min(500000000, Number(qt.estimatedBudgetPkr) || 0)),
            ownerId: current.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          ops++;
        }
      }

      if (ops > 0) {
        try {
          await batch.commit();
          await Promise.all([refreshPublicCatalog(), refreshPrivateData()]);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'restore-backup');
        }
      }
    } else {
      if (restoredContent) {
        setLocalCmsOverride(restoredContent);
        writeLocalJson(DEMO_CMS_STORAGE_KEY, restoredContent);
      }
      const nextExtra: DemoExtraRecords = {
        equipment: eqList,
        projects: projList,
        reviews: revList,
        leads: leadList,
        bookings: bkList,
        media: mediaList,
      };
      setDemoExtra(nextExtra);
      writeLocalJson(DEMO_EXTRA_STORAGE_KEY, nextExtra);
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
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        isSuperAdmin,
        hasLocalDrafts,
        demoAuthenticated,
        demoCredentials,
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
        signInWithGoogle,
        signOutUser,
        signInDemoAdmin,
        signOutDemoAdmin,
        updateDemoCredentials,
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
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within FirebaseProvider');
  }
  return ctx;
}
