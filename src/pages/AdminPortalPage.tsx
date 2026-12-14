import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Cloud,
  CloudOff,
  CloudUpload,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileEdit,
  Gauge,
  Image as ImageIcon,
  Images,
  Inbox,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  MessageSquareText,
  Moon,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  type EquipmentProduct,
  type ProjectCase,
} from '../data/companyData';
import {
  DEFAULT_AGENT_TRAINING_PROMPT,
  DEFAULT_SITE_CONTENT,
  type GoogleReviewRecord,
  type SiteContentConfig,
} from '../data/siteContentDefaults';
import { useFirebase, type BookingRecord } from '../context/FirebaseContext';
import { SmartImage } from '../components/SmartImage';
import { TransparentLogo } from '../components/TransparentLogo';
import { soundEngine } from '../utils/soundEngine';
import firebaseConfig from '../../firebase-applet-config.json';

type AdminTab =
  | 'overview'
  | 'cms'
  | 'bookings'
  | 'equipment'
  | 'projects'
  | 'reviews'
  | 'backup';

type CmsSubSection = 'home' | 'services' | 'subpages' | 'headerFooter' | 'agent';

type TimeFilter = 'all' | '7d' | '30d';

const PRESET_IMAGES = [
  { label: 'Residential Hybrid Array', url: BRAND_ASSETS.images.skarduVilla },
  { label: 'Commercial Rooftop', url: BRAND_ASSETS.images.commercialArray },
  { label: 'Inverter & LiFePO4', url: BRAND_ASSETS.images.equipmentShowroom },
  { label: 'TOPCon Panel Macro', url: BRAND_ASSETS.images.panelDetail },
  { label: 'Industrial Microgrid', url: BRAND_ASSETS.images.industrialMicrogrid },
  { label: 'Engineer Inspection', url: BRAND_ASSETS.images.engineerInspection },
];

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: typeof Gauge }> = [
  { id: 'overview', label: 'Overview', icon: Gauge },
  { id: 'cms', label: 'Site Content', icon: FileEdit },
  { id: 'bookings', label: 'Bookings & Leads', icon: Inbox },
  { id: 'equipment', label: 'Equipment', icon: Package },
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'reviews', label: 'Google Reviews', icon: Star },
  { id: 'backup', label: 'Backup & Access', icon: Database },
];

function ImageFieldControl({
  label,
  value,
  onChange,
  onUpload,
  uploading,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  onUpload: (file: File) => Promise<void>;
  uploading?: boolean;
}) {
  const isMediaRef = value?.startsWith('#media:');
  const isPreset = PRESET_IMAGES.some((p) => p.url === value);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-[#0057A8] dark:text-[#F0AC00]" />
          {label}
        </span>
        <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0057A8] hover:bg-[#004487] text-white text-[11px] font-semibold whitespace-nowrap">
          <Upload className="w-3 h-3" />
          {uploading ? 'Uploading...' : 'Upload Photo'}
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onUpload(f);
              e.target.value = '';
            }}
            className="hidden"
          />
        </label>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-16 h-12 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-700 shrink-0 border border-slate-200 dark:border-slate-600">
          <SmartImage src={value} alt={label} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0 space-y-1.5">
          <select
            value={isPreset ? value : ''}
            onChange={(e) => {
              if (e.target.value) onChange(e.target.value);
            }}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-1 text-[11px]"
          >
            <option value="">
              {isMediaRef ? 'Uploaded Photo Saved' : 'Custom URL / Uploaded Image'}
            </option>
            {PRESET_IMAGES.map((p) => (
              <option key={p.url} value={p.url}>
                Preset: {p.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste https://... image URL"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-2.5 py-1 text-[10px] font-mono truncate"
          />
        </div>
      </div>
    </div>
  );
}

export function AdminPortalPage() {
  const {
    user,
    authReady,
    isAdmin,
    isSuperAdmin,
    hasLocalDrafts,
    demoAuthenticated,
    demoCredentials,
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
    updateSiteContent,
    deleteQuickLead,
    updateBookingStatus,
    deleteBooking,
    upsertEquipment,
    deleteEquipment,
    upsertProject,
    deleteProject,
    upsertReview,
    deleteReview,
    uploadImageAsset,
    exportJsonBackup,
    restoreJsonBackup,
  } = useFirebase();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [cmsSection, setCmsSection] = useState<CmsSubSection>('home');
  const [darkMode, setDarkMode] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');

  const [statusBanner, setStatusBanner] = useState<string>('');
  const [errorBanner, setErrorBanner] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [autoSaveState, setAutoSaveState] = useState<
    'idle' | 'saving' | 'saved-cloud' | 'saved-local'
  >('idle');

  // Admin Login form state (never pre-fill credentials in client state)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSettingsPassword, setShowSettingsPassword] = useState(false);

  // Client Google Email allowlist & access request state
  const [clientEmailInput, setClientEmailInput] = useState('');
  const [clientLabelInput, setClientLabelInput] = useState('Client Admin');
  const [accessRequestNote, setAccessRequestNote] = useState('');
  const [accessRequestSent, setAccessRequestSent] = useState(false);
  const [unauthorizedHost, setUnauthorizedHost] = useState('');
  const [copiedHost, setCopiedHost] = useState('');

  // Editable CMS draft state synced with live siteContent + race-free debounced Auto-Save
  const [cmsDraft, setCmsDraft] = useState<SiteContentConfig>(() => siteContent);
  const [cmsDirty, setCmsDirty] = useState(false);
  const cmsVersionRef = useRef(0);
  const latestCmsDraftRef = useRef<SiteContentConfig>(siteContent);

  useEffect(() => {
    if (!cmsDirty) {
      setCmsDraft(siteContent);
      latestCmsDraftRef.current = siteContent;
    }
  }, [siteContent, cmsDirty]);

  const activeCms = cmsDirty ? cmsDraft : siteContent;

  const persistCmsSnapshot = useCallback(
    async (snapshot: SiteContentConfig, targetVersion: number) => {
      setAutoSaveState('saving');
      try {
        const mode = await updateSiteContent(snapshot);
        if (cmsVersionRef.current === targetVersion) {
          setCmsDirty(false);
          setAutoSaveState(mode === 'cloud' ? 'saved-cloud' : 'saved-local');
        }
        return mode;
      } catch (err) {
        if (cmsVersionRef.current === targetVersion) {
          setAutoSaveState('idle');
        }
        throw err;
      }
    },
    [updateSiteContent]
  );

  const patchCms = useCallback(
    (updater: (prev: SiteContentConfig) => SiteContentConfig, immediateSave = false) => {
      const nextVersion = cmsVersionRef.current + 1;
      cmsVersionRef.current = nextVersion;
      const base = latestCmsDraftRef.current;
      const updated = updater({
        ...base,
        pageExtras: {
          ...base.pageExtras,
          profileSyncedPdf: true,
        },
      });
      latestCmsDraftRef.current = updated;
      setCmsDraft(updated);
      setCmsDirty(true);
      setAutoSaveState('saving');

      if (immediateSave) {
        void persistCmsSnapshot(updated, nextVersion).catch((err) => {
          setErrorBanner(err instanceof Error ? err.message : String(err));
        });
      }
    },
    [persistCmsSnapshot]
  );

  useEffect(() => {
    if (!cmsDirty) return;
    const targetVersion = cmsVersionRef.current;
    const snapshot = cmsDraft;
    setAutoSaveState('saving');
    const timer = window.setTimeout(() => {
      void persistCmsSnapshot(snapshot, targetVersion).catch((err) => {
        setErrorBanner(err instanceof Error ? err.message : String(err));
      });
    }, 850);
    return () => window.clearTimeout(timer);
  }, [cmsDirty, cmsDraft, persistCmsSnapshot]);

  // Demo credentials update fields
  const [newDemoEmail, setNewDemoEmail] = useState(demoCredentials.email);
  const [newDemoPassword, setNewDemoPassword] = useState(demoCredentials.password);

  // Equipment Add/Edit Form state
  const [editingEqId, setEditingEqId] = useState<string | null>(null);
  const [eqName, setEqName] = useState('');
  const [eqCategory, setEqCategory] = useState<EquipmentProduct['category']>('Solar Panels');
  const [eqBrand, setEqBrand] = useState('Tier-1 Mono');
  const [eqSpec, setEqSpec] = useState('');
  const [eqWarranty, setEqWarranty] = useState('12 Yr Product');
  const [eqPrice, setEqPrice] = useState('25000');
  const [eqUnit, setEqUnit] = useState('per unit');
  const [eqDesc, setEqDesc] = useState('');
  const [eqImage, setEqImage] = useState<string>(BRAND_ASSETS.images.equipmentShowroom);

  // Project Add/Edit Form state
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [prTitle, setPrTitle] = useState('');
  const [prLocation, setPrLocation] = useState('Islamabad / Skardu, Pakistan');
  const [prSector, setPrSector] = useState<ProjectCase['sector']>('Commercial');
  const [prStatus, setPrStatus] = useState<NonNullable<ProjectCase['status']>>('Completed');
  const [prCompletionDate, setPrCompletionDate] = useState('Completed');
  const [prKw, setPrKw] = useState('25');
  const [prKwh, setPrKwh] = useState('20');
  const [prMwh, setPrMwh] = useState('40 MWh / yr');
  const [prSavings, setPrSavings] = useState('');
  const [prFullDesc, setPrFullDesc] = useState('');
  const [prYear, setPrYear] = useState('2025');
  const [prImage, setPrImage] = useState<string>(BRAND_ASSETS.images.commercialArray);
  const [prGallery, setPrGallery] = useState<string[]>([]);
  const [prReviewAuthor, setPrReviewAuthor] = useState('');
  const [prReviewQuote, setPrReviewQuote] = useState('');
  const [prReviewRating, setPrReviewRating] = useState('5');
  const [bulkUploadProgress, setBulkUploadProgress] = useState<string>('');

  // Client Highlight / Review Form state
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [rvName, setRvName] = useState('');
  const [rvLocation, setRvLocation] = useState('Islamabad / Skardu, Pakistan');
  const [rvRating, setRvRating] = useState('5');
  const [rvQuote, setRvQuote] = useState('');
  const [rvDateLabel, setRvDateLabel] = useState('Key Institutional Client');
  const [rvUrl, setRvUrl] = useState(DEFAULT_SITE_CONTENT.googleMapsUrl);

  const restoreInputRef = useRef<HTMLInputElement | null>(null);

  const hasDashboardAccess = isAdmin || demoAuthenticated;

  const notify = (msg: string) => {
    setErrorBanner('');
    setStatusBanner(msg);
  };

  const notifyError = (err: unknown) => {
    setStatusBanner('');
    setErrorBanner(err instanceof Error ? err.message : String(err));
  };

  const handleDemoLogin = (e: FormEvent) => {
    e.preventDefault();
    const ok = signInDemoAdmin(loginEmail, loginPassword);
    if (ok) {
      soundEngine.playSuccessChime();
      notify(
        isAdmin
          ? 'Entered Admin Dashboard (Cloud Database connected).'
          : 'Entered Admin Dashboard in Local Browser Preview mode. Sign in with Google at the top bar to publish changes to live visitors.'
      );
    } else {
      soundEngine.playToggleClick(false);
      notifyError(
        'Invalid admin email or password. Please verify your credentials or sign in with Google.'
      );
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorBanner('');
    setStatusBanner('');
    setUnauthorizedHost('');
    try {
      const signedUser = await signInWithGoogle();
      if (signedUser) {
        soundEngine.playSuccessChime();
        notify(`Signed in with Google (${signedUser.email || 'verified'}).`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'www.pakmacron.com';
        setUnauthorizedHost(host);
        notifyError(
          `Domain "${host}" needs to be added once in Firebase Console → Authentication → Settings → Authorized domains before Google Sign-In works on this domain.`
        );
      } else if (msg.includes('auth/popup-blocked')) {
        notifyError(
          'Sign-in popup was blocked by the browser. Please allow popups for this site and try again.'
        );
      } else if (!msg.includes('auth/popup-closed-by-user')) {
        notifyError(err);
      }
    }
  };

  const handleSyncLocalToCloud = async () => {
    setBusy(true);
    try {
      const { syncedItems } = await syncLocalDraftsToCloud();
      soundEngine.playSuccessChime();
      notify(
        syncedItems > 0
          ? `Pushed ${syncedItems} local preview change(s) to Live Cloud Firestore.`
          : 'All local edits are now synced with Live Cloud Firestore.'
      );
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleAuthorizeClientEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (!clientEmailInput.trim()) return;
    setBusy(true);
    try {
      await addAdminEmail(clientEmailInput, clientLabelInput);
      soundEngine.playSuccessChime();
      notify(`Authorized "${clientEmailInput.trim().toLowerCase()}" for Live Cloud Admin access.`);
      setClientEmailInput('');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleRevokeClientEmail = async (emailToRevoke: string) => {
    setBusy(true);
    try {
      await removeAdminEmail(emailToRevoke);
      soundEngine.playToggleClick(false);
      notify(`Removed Cloud Admin access for "${emailToRevoke}".`);
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleSendAccessRequest = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await submitAdminAccessRequest(accessRequestNote);
      soundEngine.playSuccessChime();
      setAccessRequestSent(true);
      notify(`Access request sent for "${user?.email}". Owner can approve it in Backup & Access.`);
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleApproveRequest = async (req: (typeof accessRequests)[number]) => {
    setBusy(true);
    try {
      await approveAccessRequest(req);
      soundEngine.playSuccessChime();
      notify(`Approved Live Cloud Admin access for "${req.email}".`);
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleRejectRequest = async (emailToReject: string) => {
    setBusy(true);
    try {
      await rejectAccessRequest(emailToReject);
      soundEngine.playToggleClick(false);
      notify(`Removed access request for "${emailToReject}".`);
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleRecheckAccess = async () => {
    setBusy(true);
    try {
      const granted = await recheckAdminAccess();
      if (granted) {
        soundEngine.playSuccessChime();
        notify(`Live Cloud editing unlocked for "${user?.email}".`);
      } else {
        soundEngine.playToggleClick(false);
        notify(
          `Still waiting for owner approval for "${user?.email}". Owner can click Approve Access in Backup & Access.`
        );
      }
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const pendingAccessRequests = useMemo(
    () => accessRequests.filter((r) => r.status === 'pending'),
    [accessRequests]
  );

  const handleUploadWithKey = async (
    file: File,
    fieldKey: string,
    applyUrl: (imageRef: string) => void
  ) => {
    setUploadingField(fieldKey);
    setErrorBanner('');
    try {
      const result = await uploadImageAsset(file, file.name);
      soundEngine.playSuccessChime();
      applyUrl(result.imageRef);
      if (result.storageMode === 'local-preview') {
        notify(
          'Photo uploaded to local browser storage (saved for preview here — click "Connect Live Cloud" at the top to publish permanently).'
        );
      } else {
        notify('Photo uploaded and saved to Live Cloud Database.');
      }
    } catch (err) {
      notifyError(err);
    } finally {
      setUploadingField(null);
    }
  };

  const handleBulkGalleryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files).slice(0, Math.max(0, 20 - prGallery.length));
    if (list.length === 0) {
      notifyError('Maximum 20 gallery photos per project reached.');
      return;
    }

    setUploadingField('proj-gallery');
    setErrorBanner('');
    const uploadedRefs: string[] = [];
    let lastMode: 'storage' | 'firestore-media' | 'local-preview' = 'local-preview';
    try {
      for (let i = 0; i < list.length; i++) {
        setBulkUploadProgress(`Uploading ${i + 1} / ${list.length}...`);
        const res = await uploadImageAsset(list[i], list[i].name);
        uploadedRefs.push(res.imageRef);
        lastMode = res.storageMode;
      }
      setPrGallery((prev) => [...prev, ...uploadedRefs].slice(0, 20));
      soundEngine.playSuccessChime();
      notify(
        lastMode === 'local-preview'
          ? `Added ${uploadedRefs.length} photo(s) locally. Click Save/Update Project below to keep them.`
          : `Uploaded ${uploadedRefs.length} photo(s) to Cloud. Click Save/Update Project below to attach them.`
      );
    } catch (err) {
      notifyError(err);
    } finally {
      setUploadingField(null);
      setBulkUploadProgress('');
    }
  };

  const handleSaveCmsNow = async () => {
    setBusy(true);
    try {
      const targetVersion = cmsVersionRef.current + 1;
      cmsVersionRef.current = targetVersion;
      latestCmsDraftRef.current = activeCms;
      const mode = await persistCmsSnapshot(activeCms, targetVersion);
      soundEngine.playSuccessChime();
      notify(
        mode === 'cloud'
          ? 'All website pages & photos saved permanently to Live Cloud Database.'
          : 'Saved changes locally in this browser. Sign in with Google to save to Live Cloud Database.'
      );
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const resetEquipmentForm = () => {
    setEditingEqId(null);
    setEqName('');
    setEqCategory('Solar Panels');
    setEqBrand('Tier-1 Mono');
    setEqSpec('');
    setEqWarranty('12 Yr Product');
    setEqPrice('25000');
    setEqUnit('per unit');
    setEqDesc('');
    setEqImage(BRAND_ASSETS.images.equipmentShowroom);
  };

  const startEditEquipment = (item: EquipmentProduct) => {
    soundEngine.playKeyClick(2);
    setEditingEqId(item.id);
    setEqName(item.name);
    setEqCategory(item.category);
    setEqBrand(item.brand);
    setEqSpec(item.specHighlight);
    setEqWarranty(item.warranty);
    setEqPrice(String(item.pricePkr));
    setEqUnit(item.unitLabel);
    setEqDesc(item.description);
    setEqImage(item.image);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveEquipment = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const id = editingEqId || `eq-${Date.now()}`;
      const mode = await upsertEquipment({
        id,
        name: eqName,
        category: eqCategory,
        brand: eqBrand,
        specHighlight: eqSpec,
        warranty: eqWarranty,
        pricePkr: Number(eqPrice) || 0,
        unitLabel: eqUnit,
        description: eqDesc,
        image: eqImage,
        inStock: true,
      });
      soundEngine.playSuccessChime();
      notify(
        mode === 'cloud'
          ? editingEqId
            ? `Updated "${eqName}" in Live Cloud Database.`
            : `Added "${eqName}" to Live Cloud Equipment catalog.`
          : editingEqId
            ? `Updated "${eqName}" in local browser preview.`
            : `Added "${eqName}" in local browser preview.`
      );
      resetEquipmentForm();
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const resetProjectForm = () => {
    setEditingProjId(null);
    setPrTitle('');
    setPrLocation('Islamabad / Skardu, Pakistan');
    setPrSector('Commercial');
    setPrStatus('Completed');
    setPrCompletionDate('Completed');
    setPrKw('25');
    setPrKwh('20');
    setPrMwh('40 MWh / yr');
    setPrSavings('');
    setPrFullDesc('');
    setPrYear('2025');
    setPrImage(BRAND_ASSETS.images.commercialArray);
    setPrGallery([]);
    setPrReviewAuthor('');
    setPrReviewQuote('');
    setPrReviewRating('5');
  };

  const startEditProject = (proj: ProjectCase) => {
    soundEngine.playKeyClick(3);
    setEditingProjId(proj.id);
    setPrTitle(proj.title);
    setPrLocation(proj.location);
    setPrSector(proj.sector);
    setPrStatus(proj.status || 'Completed');
    setPrCompletionDate(proj.completionDate || proj.year);
    setPrKw(String(proj.capacityKw));
    setPrKwh(String(proj.storageKwh));
    setPrMwh(proj.annualMwh);
    setPrSavings(proj.savingsNote);
    setPrFullDesc(proj.fullDescription || '');
    setPrYear(proj.year);
    setPrImage(proj.image);
    setPrGallery(proj.galleryImages || []);
    setPrReviewAuthor(proj.clientReviewAuthor || '');
    setPrReviewQuote(proj.clientReviewQuote || '');
    setPrReviewRating(String(proj.clientReviewRating || 5));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const id = editingProjId || `proj-${Date.now()}`;
      const mode = await upsertProject({
        id,
        title: prTitle,
        location: prLocation,
        sector: prSector,
        status: prStatus,
        completionDate: prCompletionDate,
        capacityKw: Number(prKw) || 0,
        storageKwh: Number(prKwh) || 0,
        annualMwh: prMwh,
        savingsNote: prSavings,
        fullDescription: prFullDesc,
        year: prYear,
        image: prImage,
        galleryImages: prGallery,
        clientReviewAuthor: prReviewAuthor,
        clientReviewQuote: prReviewQuote,
        clientReviewRating: prReviewQuote.trim() ? Number(prReviewRating) || 5 : 0,
      });
      soundEngine.playSuccessChime();
      notify(
        mode === 'cloud'
          ? editingProjId
            ? `Updated project "${prTitle}" in Live Cloud Database.`
            : `Saved project "${prTitle}" to Live Cloud Database.`
          : editingProjId
            ? `Updated project "${prTitle}" locally in browser preview.`
            : `Saved project "${prTitle}" locally in browser preview.`
      );
      resetProjectForm();
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const resetReviewForm = () => {
    setEditingReviewId(null);
    setRvName('');
    setRvLocation('Islamabad / Skardu, Pakistan');
    setRvRating('5');
    setRvQuote('');
    setRvDateLabel('Key Institutional Client');
    setRvUrl(activeCms.googleMapsUrl || DEFAULT_SITE_CONTENT.googleMapsUrl);
  };

  const startEditReview = (rv: GoogleReviewRecord) => {
    soundEngine.playKeyClick(1);
    setEditingReviewId(rv.id);
    setRvName(rv.name);
    setRvLocation(rv.location);
    setRvRating(String(rv.rating));
    setRvQuote(rv.quote);
    setRvDateLabel(rv.dateLabel);
    setRvUrl(rv.reviewUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveReview = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const id = editingReviewId || `rev-${Date.now()}`;
      const mode = await upsertReview({
        id,
        name: rvName,
        location: rvLocation,
        rating: Number(rvRating) || 5,
        quote: rvQuote,
        dateLabel: rvDateLabel,
        reviewUrl: rvUrl || activeCms.googleMapsUrl,
        visible: true,
      });
      soundEngine.playSuccessChime();
      notify(
        mode === 'cloud'
          ? editingReviewId
            ? `Updated review by "${rvName}" in Live Cloud Database.`
            : `Added review by "${rvName}" to Live Cloud Database.`
          : editingReviewId
            ? `Updated review by "${rvName}" locally in browser preview.`
            : `Added review by "${rvName}" locally in browser preview.`
      );
      resetReviewForm();
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleExportJson = async () => {
    setBusy(true);
    try {
      const backup = await exportJsonBackup();
      soundEngine.playSuccessChime();
      notify(
        `Exported JSON backup (${backup.data.equipment.length} equipment, ${backup.data.projects.length} projects, ${backup.data.bookings.length} bookings, ${backup.data.leads?.length || 0} leads).`
      );
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const stats = await restoreJsonBackup(file);
      soundEngine.playSuccessChime();
      setCmsDirty(false);
      notify(
        `Restored backup: ${stats.equipmentCount} equipment, ${stats.projectsCount} projects, ${stats.reviewsCount} reviews, ${stats.bookingsCount} bookings, ${stats.mediaCount} images.`
      );
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  // Filtered lists for search bar
  const q = searchQuery.trim().toLowerCase();
  const filteredLeads = useMemo(
    () =>
      q
        ? leads.filter(
            (l) =>
              l.fullName.toLowerCase().includes(q) ||
              l.email.toLowerCase().includes(q) ||
              (l.phone || '').toLowerCase().includes(q) ||
              (l.company || '').toLowerCase().includes(q) ||
              (l.message || '').toLowerCase().includes(q) ||
              l.interest.toLowerCase().includes(q)
          )
        : leads,
    [leads, q]
  );

  const filteredBookings = useMemo(
    () =>
      q
        ? bookings.filter(
            (b) =>
              b.fullName.toLowerCase().includes(q) ||
              b.refCode.toLowerCase().includes(q) ||
              b.area.toLowerCase().includes(q) ||
              b.phone.includes(q)
          )
        : bookings,
    [bookings, q]
  );

  const filteredEquipment = useMemo(
    () =>
      q
        ? equipment.filter(
            (e) =>
              e.name.toLowerCase().includes(q) ||
              e.category.toLowerCase().includes(q) ||
              e.brand.toLowerCase().includes(q)
          )
        : equipment,
    [equipment, q]
  );

  const filteredProjects = useMemo(
    () =>
      q
        ? projects.filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              p.location.toLowerCase().includes(q) ||
              p.sector.toLowerCase().includes(q)
          )
        : projects,
    [projects, q]
  );

  const filteredReviews = useMemo(
    () =>
      q
        ? reviews.filter(
            (r) =>
              r.name.toLowerCase().includes(q) ||
              r.location.toLowerCase().includes(q) ||
              r.quote.toLowerCase().includes(q)
          )
        : reviews,
    [reviews, q]
  );

  // Overview metrics
  const confirmedCount = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'completed'
  ).length;
  const bookingCompletionPct =
    bookings.length > 0 ? Math.round((confirmedCount / bookings.length) * 100) : 78;
  const totalPortfolioKw = projects.reduce((acc, p) => acc + p.capacityKw, 0);
  const visibleReviewsCount = reviews.filter((r) => r.visible).length;

  const trendBars = useMemo(() => {
    const base = timeFilter === '7d' ? 18 : timeFilter === '30d' ? 28 : 34;
    const heights = [
      58, 52, 49, 46, 44, 41, 39, 38, 36, 35, 34, 32, 34, 37, 42, 48, 54, 59, 62, 60, 56, 51, 46,
      43, 41, 45, 52, 61, 70, 79, 86, 92, 95, 97, 94, 89,
    ];
    return heights.map((h, i) => ({
      id: i,
      pct: Math.min(98, Math.max(24, Math.round((h * base) / 30 + ((bookings.length + leads.length) % 5) * 2))),
      tone: h >= 58 ? 'emerald' : h >= 42 ? 'amber' : 'rose',
    }));
  }, [timeFilter, bookings.length, leads.length]);

  const currentTabTitle = NAV_ITEMS.find((n) => n.id === tab)?.label || 'Overview';

  // Login Gate Screen
  if (!authReady || !hasDashboardAccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#DCE8E0] via-[#EEF0F2] to-[#F3E2D4] py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-4xl rounded-[28px] bg-white shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-white/80">
          <div className="lg:col-span-5 bg-[#12161E] text-white p-8 flex flex-col justify-between gap-8">
            <div>
              <TransparentLogo className="h-11 w-auto" variant="onDark" />
              <h1 className="text-2xl font-display font-bold mt-6 tracking-tight">
                Pak Macron Admin Dashboard
              </h1>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Manage every website page, hero photography, solar packages, multi-image project
                galleries, survey bookings, 2-second quick leads, and backups.
              </p>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5 text-xs">
                <p className="font-semibold text-[#F0AC00] flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  Authorized Access Only
                </p>
                <p className="text-slate-300 leading-relaxed">
                  Sign in with your verified Pak Macron administrator email & password or authorized
                  Google account.
                </p>
              </div>

              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Public Website
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 p-8 sm:p-10 space-y-6 bg-[#F6F7F9]">
            {statusBanner && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-900">
                {statusBanner}
              </div>
            )}
            {errorBanner && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-900">
                {errorBanner}
              </div>
            )}

            {unauthorizedHost && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 text-xs text-amber-950 space-y-3">
                <div className="space-y-1">
                  <p className="font-bold text-amber-900">
                    One-Time Domain Verification Required in Firebase
                  </p>
                  <p className="leading-relaxed text-amber-900/90">
                    Click the Firebase link below (using your Firebase Console owner account), go to{' '}
                    <strong>Authorized domains</strong> → <strong>Add domain</strong>, and add both
                    domains shown here:
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    unauthorizedHost,
                    unauthorizedHost.startsWith('www.')
                      ? unauthorizedHost.replace(/^www\./, '')
                      : `www.${unauthorizedHost}`,
                  ]
                    .filter((v, i, a) => Boolean(v) && a.indexOf(v) === i)
                    .map((domainItem) => (
                      <button
                        key={domainItem}
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(domainItem);
                          setCopiedHost(domainItem);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 font-mono text-[11px] font-semibold text-slate-900 hover:bg-amber-100 cursor-pointer"
                      >
                        <span>{domainItem}</span>
                        <Copy className="w-3 h-3 text-amber-700" />
                        {copiedHost === domainItem && (
                          <span className="text-[10px] text-emerald-700 font-sans font-bold">
                            Copied
                          </span>
                        )}
                      </button>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0057A8] hover:bg-[#004487] text-white text-[11px] font-bold transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Firebase Authorized Domains
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignIn()}
                    className="px-3 py-2 rounded-lg border border-amber-400 bg-white hover:bg-amber-100 text-[11px] font-semibold text-amber-950 cursor-pointer"
                  >
                    Retry Google Sign-In
                  </button>
                </div>
              </div>
            )}

            {!authReady ? (
              <p className="text-sm text-slate-500">Initializing workspace...</p>
            ) : (
              <>
                {user && !isAdmin && (
                  <form
                    onSubmit={(e) => void handleSendAccessRequest(e)}
                    className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <p>
                          Signed in as <strong className="font-mono">{user.email}</strong>. This Gmail is not authorized for Live Cloud editing yet—your sign-in attempt is logged for the site owner.
                        </p>
                        <p className="text-[11px] text-amber-900/90">
                          <strong>How to connect:</strong> 1) Owner signs in with their primary Gmail and approves <span className="font-mono">{user.email}</span> under <strong>Backup &amp; Access</strong> → 2) Click <strong>Check Access Now</strong> below.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void signOutUser()}
                        className="px-3 py-1.5 rounded-lg bg-amber-900 text-white text-[11px] font-semibold cursor-pointer shrink-0"
                      >
                        Switch Google Account
                      </button>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={accessRequestNote}
                        onChange={(e) => setAccessRequestNote(e.target.value)}
                        placeholder="Optional note (e.g. Pak Macron Client Editor)"
                        className="flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-3.5 py-1.5 rounded-lg bg-[#0057A8] hover:bg-[#004487] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        {accessRequestSent ? 'Request Sent' : 'Request Edit Access'}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleRecheckAccess()}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Check Access Now
                      </button>
                    </div>
                  </form>
                )}

                <div>
                  <h2 className="text-xl font-display font-bold text-slate-900">
                    Sign In to Admin Workspace
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Use <strong>Google Sign-In</strong> to edit and publish directly to the Live Cloud website. Email &amp; Password below is only for offline browser preview.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  Sign in with Google (Live Website Edits)
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-slate-300" />
                  <span className="px-3 text-[11px] font-medium text-slate-400">
                    OR OFFLINE PREVIEW ONLY (NOT LIVE)
                  </span>
                  <div className="flex-grow border-t border-slate-300" />
                </div>

                <form onSubmit={handleDemoLogin} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Admin Email
                    </label>
                    <input
                      type="email"
                      required
                      autoComplete="username"
                      placeholder="admin@pakmacron.pk"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        placeholder="Enter admin password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white pl-3.5 pr-10 py-2.5 text-sm text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#12161E] hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Enter Admin Dashboard
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gradient-to-br from-[#D7E6DC] via-[#EAECEE] to-[#F3E1D3] dark:from-[#06090D] dark:via-[#0B1017] dark:to-[#111722] p-2 sm:p-5 lg:p-7 transition-colors">
        {/* Main Rounded TOOTA-Inspired Dashboard Frame */}
        <div className="max-w-[1400px] mx-auto rounded-[28px] bg-[#12161E] shadow-2xl overflow-hidden flex flex-col lg:flex-row min-h-[840px]">
          {/* LEFT DARK SIDEBAR */}
          <aside className="w-full lg:w-[245px] shrink-0 bg-[#12161E] text-white p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-6">
                <div className="flex items-center gap-2.5 min-w-0">
                  <TransparentLogo className="h-9 w-auto shrink-0" variant="onDark" />
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen((p) => !p)}
                  aria-label="Toggle dashboard sidebar"
                  className="lg:hidden p-2 rounded-lg bg-white/10 text-white"
                >
                  {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>

              <nav
                className={`${
                  mobileNavOpen ? 'flex' : 'hidden lg:flex'
                } flex-col gap-1.5`}
              >
                {NAV_ITEMS.map((item, idx) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeyClick(idx);
                        setTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#12161E] font-semibold shadow-sm'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'bookings' && bookings.length + leads.length > 0 && (
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                            active ? 'bg-[#0057A8] text-white' : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {bookings.length + leads.length}
                        </span>
                      )}
                      {item.id === 'backup' && isSuperAdmin && pendingAccessRequests.length > 0 && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-[#F0AC00] text-[#061830] font-bold">
                          {pendingAccessRequests.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-8 space-y-4 hidden lg:block">
              <div className="space-y-2">
                <p className="text-[11px] font-medium text-slate-400 px-1">
                  {darkMode ? 'Dark Mode' : 'Light Mode'}
                </p>
                <div className="grid grid-cols-2 rounded-full bg-[#1E242E] p-1">
                  <button
                    type="button"
                    aria-label="Switch dashboard to Light Mode"
                    onClick={() => {
                      soundEngine.playToggleClick(false);
                      setDarkMode(false);
                    }}
                    className={`flex items-center justify-center py-2 rounded-full transition-colors ${
                      !darkMode
                        ? 'bg-white text-[#12161E] shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Switch dashboard to Dark Mode"
                    onClick={() => {
                      soundEngine.playToggleClick(true);
                      setDarkMode(true);
                    }}
                    className={`flex items-center justify-center py-2 rounded-full transition-colors ${
                      darkMode
                        ? 'bg-white text-[#12161E] shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Link
                  to="/"
                  onClick={() => soundEngine.playKeyClick(1)}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Website
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    signOutDemoAdmin();
                    if (user) void signOutUser();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN WORKSPACE CANVAS */}
          <main className="flex-1 bg-[#F1F2F4] dark:bg-[#161B24] rounded-t-[24px] lg:rounded-l-[24px] lg:rounded-tr-none p-5 sm:p-7 lg:p-8 text-slate-900 dark:text-slate-100 space-y-6 overflow-x-hidden">
            {/* Clean Top Header Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
                  {currentTabTitle}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Pak Macron Engineering Services Pvt. Ltd. · Website CMS & Operations
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {autoSaveState !== 'idle' && (
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold ${
                      autoSaveState === 'saving'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                        : autoSaveState === 'saved-cloud'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                          : 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {autoSaveState === 'saving'
                      ? 'Saving...'
                      : autoSaveState === 'saved-cloud'
                        ? 'Saved to Cloud'
                        : 'Saved Locally'}
                  </span>
                )}

                <div className="relative flex-1 sm:flex-initial">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search records..."
                    className="w-full sm:w-56 rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#0057A8]"
                  />
                </div>

                <div className="flex items-center gap-2.5 bg-white dark:bg-slate-800 rounded-full pl-1.5 pr-3.5 py-1 border border-slate-200/80 dark:border-slate-700">
                  <div className="w-7 h-7 rounded-full bg-[#061830] text-[#F0AC00] font-mono text-[11px] font-bold flex items-center justify-center">
                    PM
                  </div>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 max-w-[150px] truncate">
                    {user?.email || demoCredentials.email}
                  </span>
                </div>
              </div>
            </div>

            {/* Persistent Cloud vs Local Database Connection Bar */}
            {isAdmin ? (
              <div className="rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-emerald-950 dark:text-emerald-200">
                  <Cloud className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Live Cloud Database Connected</strong> · Signed in as{' '}
                    <span className="font-mono">{user?.email}</span>. Every photo and text update saves permanently for all website visitors.
                  </span>
                </div>
                {hasLocalDrafts && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSyncLocalToCloud()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Push Local Drafts to Live Cloud
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-amber-950 dark:text-amber-100">
                  <CloudOff className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    {user ? (
                      <>
                        Signed in as <strong className="font-mono">{user.email}</strong> (not authorized for Live Cloud writes yet). Edits right now stay in <strong>Local Browser Preview</strong> only.
                      </>
                    ) : (
                      <>
                        <strong>Local Browser Preview Mode</strong> · Email &amp; password edits only stay in this browser. Connect an authorized Google Admin account to save live for all visitors.
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {user ? (
                    <button
                      type="button"
                      onClick={() => void signOutUser()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-900 hover:bg-black text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Switch Google Account
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleGoogleSignIn()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      Connect Live Cloud (Google)
                    </button>
                  )}
                </div>
              </div>
            )}

            {isSuperAdmin && pendingAccessRequests.length > 0 && (
              <div className="rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-sky-950 dark:text-sky-100">
                  <UserPlus className="w-4 h-4 text-[#0057A8] dark:text-[#F0AC00] shrink-0" />
                  <span>
                    <strong>{pendingAccessRequests.length} Client Google Login Request(s):</strong>{' '}
                    <span className="font-mono">
                      {pendingAccessRequests.map((r) => r.email).join(', ')}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('backup')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Review &amp; Approve in Backup &amp; Access
                </button>
              </div>
            )}

            {/* Floating top-right toast so status/errors remain visible while scrolled down */}
            {(statusBanner || errorBanner) && (
              <div className="fixed top-4 right-4 z-50 max-w-sm space-y-2">
                {statusBanner && (
                  <div className="rounded-2xl bg-emerald-600 text-white shadow-xl px-4 py-3 text-xs font-semibold flex items-start justify-between gap-2.5">
                    <span className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{statusBanner}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setStatusBanner('')}
                      aria-label="Close notification"
                      className="opacity-80 hover:opacity-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {errorBanner && (
                  <div className="rounded-2xl bg-red-600 text-white shadow-xl px-4 py-3 text-xs font-semibold flex items-start justify-between gap-2.5">
                    <span className="flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorBanner}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setErrorBanner('')}
                      aria-label="Close error"
                      className="opacity-80 hover:opacity-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* === TAB 1: OVERVIEW === */}
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 bg-white/80 dark:bg-slate-800/80 p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => setTab('cms')}
                      className="px-4 py-1.5 rounded-full bg-[#12161E] dark:bg-white text-white dark:text-[#12161E] text-xs font-semibold cursor-pointer"
                    >
                      Edit Website Pages
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('bookings')}
                      className="px-4 py-1.5 rounded-full text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 cursor-pointer"
                    >
                      Bookings & Quick Leads
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: '7d', label: 'Last 7 days' },
                        { id: '30d', label: 'Last Month' },
                        { id: 'all', label: 'All Time' },
                      ] as Array<{ id: TimeFilter; label: string }>
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playKeyClick(2);
                          setTimeFilter(f.id);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                          timeFilter === f.id
                            ? 'bg-[#12161E] dark:bg-white text-white dark:text-[#12161E] font-semibold'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                  <div className="xl:col-span-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-6 space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                          {totalPortfolioKw.toLocaleString()} kW
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          Deployed Solar Capacity & Survey Pipeline ({projects.length} projects)
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-emerald-600 tabular-nums">
                        {bookingCompletionPct}% Survey Confirmed
                      </span>
                    </div>

                    <div className="rounded-2xl bg-slate-100 dark:bg-slate-800 p-1.5 flex items-center justify-between gap-3">
                      <div
                        className="h-10 rounded-xl flex items-center px-4 text-xs font-semibold text-slate-900 transition-all"
                        style={{
                          width: `${Math.max(48, Math.min(82, bookingCompletionPct))}%`,
                          background:
                            'linear-gradient(90deg, #F8B4A0 0%, #EFEA72 48%, #7CF77E 100%)',
                        }}
                      >
                        Customer Inquiries & Surveys
                      </div>
                      <span className="pr-3 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                        {bookings.length + leads.length} Total
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#F8F9FA] dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-5">
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-4">
                        <div className="flex items-center gap-3">
                          <span>Mon</span>
                          <span>Wed</span>
                          <span>Fri</span>
                        </div>
                        <span className="font-mono">Nationwide Solar Activity</span>
                      </div>

                      <div className="flex items-end justify-between gap-1 h-28">
                        <div className="pr-4 hidden sm:block self-end">
                          <p className="text-lg font-display font-semibold text-slate-900 dark:text-white leading-tight">
                            Trends
                            <br />
                            Over Time
                          </p>
                        </div>
                        <div className="flex-1 flex items-end justify-between gap-[3px] h-full">
                          {trendBars.map((b) => (
                            <div
                              key={b.id}
                              style={{ height: `${b.pct}%` }}
                              className={`flex-1 rounded-full transition-all ${
                                b.tone === 'emerald'
                                  ? 'bg-emerald-400'
                                  : b.tone === 'amber'
                                    ? 'bg-amber-300'
                                    : 'bg-rose-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="xl:col-span-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-6 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                          Google Maps Top Reviews
                        </h2>
                        <a
                          href={activeCms.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-semibold text-[#0057A8] dark:text-[#F0AC00] inline-flex items-center gap-1"
                        >
                          Maps <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center pb-4 border-b border-slate-100 dark:border-slate-800">
                        {reviews.slice(0, 3).map((rv, i) => (
                          <div key={rv.id} className="space-y-1">
                            <div
                              className={`mx-auto rounded-full bg-[#061830] text-[#F0AC00] font-mono font-bold flex items-center justify-center ${
                                i === 1 ? 'w-12 h-12 text-sm' : 'w-10 h-10 text-xs mt-1'
                              }`}
                            >
                              {rv.name
                                .split(' ')
                                .map((s) => s[0])
                                .slice(0, 2)
                                .join('')}
                            </div>
                            <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                              {rv.name.split(' ')[0]}
                            </p>
                            <p className="text-[11px] font-mono text-amber-500">★ {rv.rating}.0</p>
                          </div>
                        ))}
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
                        {reviews.slice(0, 4).map((rv) => (
                          <div key={rv.id} className="py-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {rv.name}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">{rv.location}</p>
                            </div>
                            <span className="text-xs font-mono font-semibold text-amber-500 shrink-0">
                              ★ {rv.rating}.0
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setTab('reviews')}
                      className="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
                    >
                      Manage Google Reviews
                    </button>
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-display font-bold text-slate-800 dark:text-slate-200 mb-3">
                    Metrics
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {[
                      {
                        title: 'Survey Bookings',
                        value: bookings.length,
                        sub: `${confirmedCount} confirmed`,
                        pct: bookingCompletionPct,
                        barColor: 'bg-emerald-500',
                        target: 'bookings' as AdminTab,
                      },
                      {
                        title: 'Quick Entry Leads',
                        value: leads.length,
                        sub: '2-second popup requests',
                        pct: leads.length > 0 ? 100 : 40,
                        barColor: 'bg-[#0057A8]',
                        target: 'bookings' as AdminTab,
                      },
                      {
                        title: 'Solar Projects',
                        value: projects.length,
                        sub: `${totalPortfolioKw} kW total`,
                        pct: 92,
                        barColor: 'bg-[#F0AC00]',
                        target: 'projects' as AdminTab,
                      },
                      {
                        title: 'Google Reviews',
                        value: visibleReviewsCount,
                        sub: `${activeCms.googleMapsRating}★ Google Maps`,
                        pct: 96,
                        barColor: 'bg-emerald-500',
                        target: 'reviews' as AdminTab,
                      },
                    ].map((card) => (
                      <button
                        key={card.title}
                        type="button"
                        onClick={() => setTab(card.target)}
                        className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-4 space-y-3 hover:border-[#0057A8] transition-colors"
                      >
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span>{card.title}</span>
                          <span className="font-mono text-[#0057A8] dark:text-[#F0AC00]">Live</span>
                        </div>
                        <div>
                          <p className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                            {String(card.value).padStart(2, '0')}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{card.sub}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${card.barColor}`}
                              style={{ width: `${card.pct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                            {card.pct}%
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* === TAB 2: FULL PAGE-BY-PAGE SITE CONTENT CMS (AUTO-SAVES) === */}
            {tab === 'cms' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'home', label: 'Home Page' },
                        { id: 'services', label: 'Services Page' },
                        { id: 'subpages', label: 'Equipment, Calc & Booking' },
                        { id: 'headerFooter', label: 'Header, Offices & Popup' },
                        { id: 'agent', label: 'AI Agent Training' },
                      ] as Array<{ id: CmsSubSection; label: string }>
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setCmsSection(s.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          cmsSection === s.id
                            ? 'bg-[#12161E] dark:bg-white text-white dark:text-[#12161E]'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSaveCmsNow()}
                    className="px-4 py-2 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {busy ? 'Saving...' : 'Save Now'}
                  </button>
                </div>

                {/* CMS SUBTAB 1: HOME PAGE (ALL SECTIONS) */}
                {cmsSection === 'home' && (
                  <div className="space-y-6">
                    {/* Hero & Circles */}
                    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
                      <h2 className="text-base font-display font-bold">
                        1. Hero Headlines, Background & 3 Orbital Circles
                      </h2>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Headline Line 1</label>
                          <input
                            type="text"
                            value={activeCms.heroHeadlineLine1}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, heroHeadlineLine1: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Headline Line 2</label>
                          <input
                            type="text"
                            value={activeCms.heroHeadlineLine2}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, heroHeadlineLine2: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Headline Line 3</label>
                          <input
                            type="text"
                            value={activeCms.heroHeadlineLine3}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, heroHeadlineLine3: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">Hero Subtext</label>
                        <textarea
                          rows={2}
                          value={activeCms.heroSubtext}
                          onChange={(e) =>
                            patchCms((p) => ({ ...p, heroSubtext: e.target.value }))
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                      </div>

                      <ImageFieldControl
                        label="Hero Background Photo"
                        value={activeCms.heroBgImage}
                        uploading={uploadingField === 'hero-bg'}
                        onChange={(url) => patchCms((p) => ({ ...p, heroBgImage: url }))}
                        onUpload={(file) =>
                          handleUploadWithKey(file, 'hero-bg', (url) =>
                            patchCms((p) => ({ ...p, heroBgImage: url }), true)
                          )
                        }
                      />

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
                        {activeCms.heroOrbits.map((orbit, idx) => (
                          <div
                            key={orbit.id}
                            className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-2.5"
                          >
                            <input
                              type="text"
                              value={orbit.label}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.heroOrbits];
                                  next[idx] = { ...next[idx], label: e.target.value };
                                  return { ...p, heroOrbits: next };
                                })
                              }
                              placeholder="Circle Button Label"
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
                            />
                            <input
                              type="text"
                              value={orbit.caption}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.heroOrbits];
                                  next[idx] = { ...next[idx], caption: e.target.value };
                                  return { ...p, heroOrbits: next };
                                })
                              }
                              placeholder="Bottom Circle Caption"
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                            />
                            <ImageFieldControl
                              label={`Circle #${idx + 1} Photo`}
                              value={orbit.image}
                              uploading={uploadingField === `orbit-${idx}`}
                              onChange={(url) =>
                                patchCms((p) => {
                                  const next = [...p.heroOrbits];
                                  next[idx] = { ...next[idx], image: url };
                                  return { ...p, heroOrbits: next };
                                })
                              }
                              onUpload={(file) =>
                                handleUploadWithKey(file, `orbit-${idx}`, (url) =>
                                  patchCms((p) => {
                                    const next = [...p.heroOrbits];
                                    next[idx] = { ...next[idx], image: url };
                                    return { ...p, heroOrbits: next };
                                  }, true)
                                )
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 6 Solar Packages + Calendar */}
                    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
                      <h2 className="text-base font-display font-bold">
                        2. Solar Packages Carousel & Survey Calendar
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Packages Heading
                          </label>
                          <input
                            type="text"
                            value={activeCms.packagesHeading}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, packagesHeading: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Packages CTA Label
                          </label>
                          <input
                            type="text"
                            value={activeCms.packagesCtaLabel}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, packagesCtaLabel: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Calendar Heading
                          </label>
                          <input
                            type="text"
                            value={activeCms.calendarHeading}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, calendarHeading: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Packages Subtext</label>
                        <input
                          type="text"
                          value={activeCms.packagesSubtext}
                          onChange={(e) =>
                            patchCms((p) => ({ ...p, packagesSubtext: e.target.value }))
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {activeCms.packages.map((pkg, idx) => (
                          <div
                            key={pkg.id}
                            className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-2.5"
                          >
                            <input
                              type="text"
                              value={pkg.title}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.packages];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  return { ...p, packages: next };
                                })
                              }
                              placeholder="Package Title"
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
                            />
                            <input
                              type="text"
                              value={pkg.subtitle}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.packages];
                                  next[idx] = { ...next[idx], subtitle: e.target.value };
                                  return { ...p, packages: next };
                                })
                              }
                              placeholder="Subtitle"
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                            />
                            <ImageFieldControl
                              label={`Package #${idx + 1} Photo`}
                              value={pkg.image}
                              uploading={uploadingField === `pkg-${idx}`}
                              onChange={(url) =>
                                patchCms((p) => {
                                  const next = [...p.packages];
                                  next[idx] = { ...next[idx], image: url };
                                  return { ...p, packages: next };
                                })
                              }
                              onUpload={(file) =>
                                handleUploadWithKey(file, `pkg-${idx}`, (url) =>
                                  patchCms((p) => {
                                    const next = [...p.packages];
                                    next[idx] = { ...next[idx], image: url };
                                    return { ...p, packages: next };
                                  }, true)
                                )
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Premier 5 Staggered Cards */}
                    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
                      <h2 className="text-base font-display font-bold">
                        3. Premier Solar Systems (5 Staggered Cards)
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Section Heading</label>
                          <input
                            type="text"
                            value={activeCms.facilitiesHeading}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, facilitiesHeading: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Lead Text</label>
                          <input
                            type="text"
                            value={activeCms.facilitiesLeadText}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, facilitiesLeadText: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Button Label</label>
                          <input
                            type="text"
                            value={activeCms.facilitiesCtaLabel}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, facilitiesCtaLabel: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {activeCms.facilities.map((fac, idx) => (
                          <div
                            key={fac.id}
                            className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-2.5"
                          >
                            <input
                              type="text"
                              value={fac.title}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.facilities];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  return { ...p, facilities: next };
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
                            />
                            <select
                              value={fac.to}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.facilities];
                                  next[idx] = { ...next[idx], to: e.target.value };
                                  return { ...p, facilities: next };
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                            >
                              <option value="/services">Link: /services</option>
                              <option value="/equipment">Link: /equipment</option>
                              <option value="/projects">Link: /projects</option>
                              <option value="/calculators">Link: /calculators</option>
                            </select>
                            <ImageFieldControl
                              label={`Card #${idx + 1} Photo`}
                              value={fac.image}
                              uploading={uploadingField === `fac-${idx}`}
                              onChange={(url) =>
                                patchCms((p) => {
                                  const next = [...p.facilities];
                                  next[idx] = { ...next[idx], image: url };
                                  return { ...p, facilities: next };
                                })
                              }
                              onUpload={(file) =>
                                handleUploadWithKey(file, `fac-${idx}`, (url) =>
                                  patchCms((p) => {
                                    const next = [...p.facilities];
                                    next[idx] = { ...next[idx], image: url };
                                    return { ...p, facilities: next };
                                  }, true)
                                )
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Terrain Mosaic + 3D Lab + Reviews & Home Bottom Booking */}
                    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
                      <h2 className="text-base font-display font-bold">
                        4. Terrain Mosaic, 3D Lab, Reviews & Home Survey Section
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Terrain Heading</label>
                          <input
                            type="text"
                            value={activeCms.terrainHeading}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, terrainHeading: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Terrain Description
                          </label>
                          <input
                            type="text"
                            value={activeCms.terrainDescription}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, terrainDescription: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Terrain Button Label
                          </label>
                          <input
                            type="text"
                            value={activeCms.terrainCtaLabel}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, terrainCtaLabel: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ImageFieldControl
                          label="Mosaic Photo 1 (Left)"
                          value={activeCms.terrainImageLeft}
                          uploading={uploadingField === 't-left'}
                          onChange={(url) => patchCms((p) => ({ ...p, terrainImageLeft: url }))}
                          onUpload={(f) =>
                            handleUploadWithKey(f, 't-left', (url) =>
                              patchCms((p) => ({ ...p, terrainImageLeft: url }), true)
                            )
                          }
                        />
                        <ImageFieldControl
                          label="Mosaic Photo 2 (Top Center)"
                          value={activeCms.terrainImageTopCenter}
                          uploading={uploadingField === 't-top'}
                          onChange={(url) =>
                            patchCms((p) => ({ ...p, terrainImageTopCenter: url }))
                          }
                          onUpload={(f) =>
                            handleUploadWithKey(f, 't-top', (url) =>
                              patchCms((p) => ({ ...p, terrainImageTopCenter: url }), true)
                            )
                          }
                        />
                        <ImageFieldControl
                          label="Mosaic Photo 3 (Bottom Center)"
                          value={activeCms.terrainImageBottomCenter}
                          uploading={uploadingField === 't-bot'}
                          onChange={(url) =>
                            patchCms((p) => ({ ...p, terrainImageBottomCenter: url }))
                          }
                          onUpload={(f) =>
                            handleUploadWithKey(f, 't-bot', (url) =>
                              patchCms((p) => ({ ...p, terrainImageBottomCenter: url }), true)
                            )
                          }
                        />
                        <ImageFieldControl
                          label="Mosaic Photo 4 (Right)"
                          value={activeCms.terrainImageRight}
                          uploading={uploadingField === 't-right'}
                          onChange={(url) => patchCms((p) => ({ ...p, terrainImageRight: url }))}
                          onUpload={(f) =>
                            handleUploadWithKey(f, 't-right', (url) =>
                              patchCms((p) => ({ ...p, terrainImageRight: url }), true)
                            )
                          }
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                        <div>
                          <label className="block text-xs font-semibold mb-1">3D Section Kicker</label>
                          <input
                            type="text"
                            value={activeCms.labKicker}
                            onChange={(e) => patchCms((p) => ({ ...p, labKicker: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">3D Section Heading</label>
                          <input
                            type="text"
                            value={activeCms.labHeading}
                            onChange={(e) => patchCms((p) => ({ ...p, labHeading: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">3D Section Subtext</label>
                          <input
                            type="text"
                            value={activeCms.labSubtext}
                            onChange={(e) => patchCms((p) => ({ ...p, labSubtext: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Project Marquee Caption
                          </label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.projectsReelCaption}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: { ...p.pageExtras, projectsReelCaption: e.target.value },
                              }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Reviews Heading</label>
                          <input
                            type="text"
                            value={activeCms.reviewsHeading}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, reviewsHeading: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Reviews Subtext</label>
                          <input
                            type="text"
                            value={activeCms.reviewsSubtext}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, reviewsSubtext: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Bottom Booking Heading
                          </label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.homeBookingHeading}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: { ...p.pageExtras, homeBookingHeading: e.target.value },
                              }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* CMS SUBTAB 2: SERVICES PAGE COMPLETE EDITOR */}
                {cmsSection === 'services' && (
                  <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6">
                    <h2 className="text-base font-display font-bold">
                      Services Page: Header, Service Cards, Deliverables & 4-Step Workflow
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Top Kicker Badge
                        </label>
                        <input
                          type="text"
                          value={activeCms.pageExtras.servicesPageKicker}
                          onChange={(e) =>
                            patchCms((p) => ({
                              ...p,
                              pageExtras: { ...p.pageExtras, servicesPageKicker: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Services Page Main Title
                        </label>
                        <input
                          type="text"
                          value={activeCms.servicesPageTitle}
                          onChange={(e) =>
                            patchCms((p) => ({ ...p, servicesPageTitle: e.target.value }))
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Services Page Subtitle
                      </label>
                      <textarea
                        rows={2}
                        value={activeCms.servicesPageSubtext}
                        onChange={(e) =>
                          patchCms((p) => ({ ...p, servicesPageSubtext: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                      />
                    </div>

                    {/* All 4 Service Pillars */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                      {activeCms.services.map((srv, idx) => (
                        <div
                          key={srv.id}
                          className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={srv.title}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.services];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  return { ...p, services: next };
                                })
                              }
                              placeholder="Service Title"
                              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
                            />
                            <input
                              type="text"
                              value={srv.typicalCapacity}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.services];
                                  next[idx] = { ...next[idx], typicalCapacity: e.target.value };
                                  return { ...p, services: next };
                                })
                              }
                              placeholder="3 kW – 15 kW"
                              className="w-28 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 text-xs font-mono"
                            />
                          </div>

                          <textarea
                            rows={2}
                            value={srv.summary}
                            onChange={(e) =>
                              patchCms((p) => {
                                const next = [...p.services];
                                next[idx] = { ...next[idx], summary: e.target.value };
                                return { ...p, services: next };
                              })
                            }
                            placeholder="Summary text"
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                          />

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                              Deliverables (one per line)
                            </label>
                            <textarea
                              rows={3}
                              value={srv.deliverables.join('\n')}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.services];
                                  next[idx] = {
                                    ...next[idx],
                                    deliverables: e.target.value
                                      .split('\n')
                                      .map((line) => line.trim())
                                      .filter(Boolean),
                                  };
                                  return { ...p, services: next };
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                            />
                          </div>

                          <ImageFieldControl
                            label={`Service #${idx + 1} Photo`}
                            value={srv.image}
                            uploading={uploadingField === `srv-${idx}`}
                            onChange={(url) =>
                              patchCms((p) => {
                                const next = [...p.services];
                                next[idx] = { ...next[idx], image: url };
                                return { ...p, services: next };
                              })
                            }
                            onUpload={(f) =>
                              handleUploadWithKey(f, `srv-${idx}`, (url) =>
                                patchCms((p) => {
                                  const next = [...p.services];
                                  next[idx] = { ...next[idx], image: url };
                                  return { ...p, services: next };
                                }, true)
                              )
                            }
                          />
                        </div>
                      ))}
                    </div>

                    {/* 4-Stage Workflow */}
                    <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Execution Workflow Heading
                        </label>
                        <input
                          type="text"
                          value={activeCms.pageExtras.servicesWorkflowHeading}
                          onChange={(e) =>
                            patchCms((p) => ({
                              ...p,
                              pageExtras: {
                                ...p.pageExtras,
                                servicesWorkflowHeading: e.target.value,
                              },
                            }))
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        {activeCms.pageExtras.servicesStages.map((stg, idx) => (
                          <div
                            key={stg.step}
                            className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2"
                          >
                            <span className="font-mono text-xs font-bold text-[#F0AC00]">
                              Step {stg.step}
                            </span>
                            <input
                              type="text"
                              value={stg.title}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.pageExtras.servicesStages];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  return {
                                    ...p,
                                    pageExtras: { ...p.pageExtras, servicesStages: next },
                                  };
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold"
                            />
                            <textarea
                              rows={3}
                              value={stg.detail}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.pageExtras.servicesStages];
                                  next[idx] = { ...next[idx], detail: e.target.value };
                                  return {
                                    ...p,
                                    pageExtras: { ...p.pageExtras, servicesStages: next },
                                  };
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* CMS SUBTAB 3: EQUIPMENT, CALCULATORS, PROJECTS & BOOKING PAGES */}
                {cmsSection === 'subpages' && (
                  <div className="space-y-6">
                    {/* Equipment & Projects Page Headers */}
                    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                      <h2 className="text-base font-display font-bold">
                        Equipment & Projects Page Headers
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
                          <p className="text-xs font-bold text-[#0057A8] dark:text-[#F0AC00]">
                            Equipment Page
                          </p>
                          <input
                            type="text"
                            value={activeCms.pageExtras.equipmentPageKicker}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: {
                                  ...p.pageExtras,
                                  equipmentPageKicker: e.target.value,
                                },
                              }))
                            }
                            placeholder="Kicker"
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            value={activeCms.equipmentPageTitle}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, equipmentPageTitle: e.target.value }))
                            }
                            placeholder="Title"
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
                          />
                          <textarea
                            rows={2}
                            value={activeCms.equipmentPageSubtext}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, equipmentPageSubtext: e.target.value }))
                            }
                            placeholder="Subtext"
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                          />
                        </div>

                        <div className="space-y-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
                          <p className="text-xs font-bold text-[#0057A8] dark:text-[#F0AC00]">
                            Projects Page
                          </p>
                          <input
                            type="text"
                            value={activeCms.pageExtras.projectsPageKicker}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: {
                                  ...p.pageExtras,
                                  projectsPageKicker: e.target.value,
                                },
                              }))
                            }
                            placeholder="Kicker"
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            value={activeCms.projectsPageTitle}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, projectsPageTitle: e.target.value }))
                            }
                            placeholder="Title"
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
                          />
                          <textarea
                            rows={2}
                            value={activeCms.projectsPageSubtext}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, projectsPageSubtext: e.target.value }))
                            }
                            placeholder="Subtext"
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Calculators Page + 3 Notes */}
                    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                      <h2 className="text-base font-display font-bold">
                        Calculators Page & 3 Engineering Notes
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={activeCms.pageExtras.calculatorsPageKicker}
                          onChange={(e) =>
                            patchCms((p) => ({
                              ...p,
                              pageExtras: {
                                ...p.pageExtras,
                                calculatorsPageKicker: e.target.value,
                              },
                            }))
                          }
                          placeholder="Calculators Kicker"
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={activeCms.calculatorsPageTitle}
                          onChange={(e) =>
                            patchCms((p) => ({ ...p, calculatorsPageTitle: e.target.value }))
                          }
                          placeholder="Calculators Page Title"
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={activeCms.calculatorsPageSubtext}
                        onChange={(e) =>
                          patchCms((p) => ({ ...p, calculatorsPageSubtext: e.target.value }))
                        }
                        placeholder="Calculators Subtitle"
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                      />

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                        {activeCms.pageExtras.calculatorNotes.map((note, idx) => (
                          <div
                            key={note.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2"
                          >
                            <input
                              type="text"
                              value={note.title}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.pageExtras.calculatorNotes];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  return {
                                    ...p,
                                    pageExtras: { ...p.pageExtras, calculatorNotes: next },
                                  };
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold"
                            />
                            <textarea
                              rows={3}
                              value={note.detail}
                              onChange={(e) =>
                                patchCms((p) => {
                                  const next = [...p.pageExtras.calculatorNotes];
                                  next[idx] = { ...next[idx], detail: e.target.value };
                                  return {
                                    ...p,
                                    pageExtras: { ...p.pageExtras, calculatorNotes: next },
                                  };
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Booking Page */}
                    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                      <h2 className="text-base font-display font-bold">
                        Booking Page Header & Office Photo
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={activeCms.pageExtras.bookingPageKicker}
                          onChange={(e) =>
                            patchCms((p) => ({
                              ...p,
                              pageExtras: { ...p.pageExtras, bookingPageKicker: e.target.value },
                            }))
                          }
                          placeholder="Booking Kicker"
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={activeCms.pageExtras.bookingPageTitle}
                          onChange={(e) =>
                            patchCms((p) => ({
                              ...p,
                              pageExtras: { ...p.pageExtras, bookingPageTitle: e.target.value },
                            }))
                          }
                          placeholder="Booking Title"
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={activeCms.pageExtras.bookingPageSubtext}
                        onChange={(e) =>
                          patchCms((p) => ({
                            ...p,
                            pageExtras: { ...p.pageExtras, bookingPageSubtext: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                      />
                      <ImageFieldControl
                        label="Booking Page Sidebar Office Photo"
                        value={activeCms.pageExtras.bookingPagePhoto}
                        uploading={uploadingField === 'bk-photo'}
                        onChange={(url) =>
                          patchCms((p) => ({
                            ...p,
                            pageExtras: { ...p.pageExtras, bookingPagePhoto: url },
                          }))
                        }
                        onUpload={(f) =>
                          handleUploadWithKey(f, 'bk-photo', (url) =>
                            patchCms(
                              (p) => ({
                                ...p,
                                pageExtras: { ...p.pageExtras, bookingPagePhoto: url },
                              }),
                              true
                            )
                          )
                        }
                      />
                    </div>
                  </div>
                )}

                {/* CMS SUBTAB 4: HEADER, FOOTER, COMPANY CONTACT & 2-SECOND QUICK POPUP */}
                {cmsSection === 'headerFooter' && (
                  <div className="space-y-6">
                    {/* Nav Menu Labels */}
                    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                      <h2 className="text-base font-display font-bold">
                        Top Navigation Menu & CTA Button
                      </h2>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">Link 1</label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.navHomeLabel}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: { ...p.pageExtras, navHomeLabel: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">Link 2</label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.navServicesLabel}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: { ...p.pageExtras, navServicesLabel: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">Link 3</label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.navEquipmentLabel}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: { ...p.pageExtras, navEquipmentLabel: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">Link 4 (About Us)</label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.navAboutLabel ?? 'About Us'}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: {
                                  ...p.pageExtras,
                                  navAboutLabel: e.target.value,
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">Link 5</label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.navProjectsLabel}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: { ...p.pageExtras, navProjectsLabel: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">CTA Button</label>
                          <input
                            type="text"
                            value={activeCms.bookingButtonLabel}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, bookingButtonLabel: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Quick Contact Side Popup Settings */}
                    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-base font-display font-bold flex items-center gap-2">
                          <Mail className="w-4 h-4 text-[#0057A8] dark:text-[#F0AC00]" />
                          Floating Side Contact Popup
                        </h2>
                        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={activeCms.pageExtras.quickPopupEnabled}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: { ...p.pageExtras, quickPopupEnabled: e.target.checked },
                              }))
                            }
                            className="rounded"
                          />
                          Enable Entry Popup
                        </label>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Delay After Open (Seconds)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={activeCms.pageExtras.quickPopupDelaySec}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: {
                                  ...p.pageExtras,
                                  quickPopupDelaySec: Number(e.target.value) || 2,
                                },
                              }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Popup Heading</label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.quickPopupHeading}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: { ...p.pageExtras, quickPopupHeading: e.target.value },
                              }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Submit Button Text
                          </label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.quickPopupButtonLabel}
                            onChange={(e) =>
                              patchCms((p) => ({
                                ...p,
                                pageExtras: {
                                  ...p.pageExtras,
                                  quickPopupButtonLabel: e.target.value,
                                },
                              }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Popup Subtext</label>
                        <input
                          type="text"
                          value={activeCms.pageExtras.quickPopupSubtext}
                          onChange={(e) =>
                            patchCms((p) => ({
                              ...p,
                              pageExtras: { ...p.pageExtras, quickPopupSubtext: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    {/* Company Contact, Islamabad & Skardu Offices & Footer */}
                    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                      <h2 className="text-base font-display font-bold">
                        Company Info, Offices, Contact Number & Footer Copy
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Company Name</label>
                          <input
                            type="text"
                            value={activeCms.companyName}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, companyName: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Official Phone / WhatsApp
                          </label>
                          <input
                            type="text"
                            value={activeCms.whatsappNumber}
                            onChange={(e) => {
                              const val = e.target.value;
                              const digits = val.replace(/\D/g, '') || '923422900942';
                              patchCms((p) => ({
                                ...p,
                                whatsappNumber: val,
                                whatsappDigits: digits,
                              }));
                            }}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Engineering Desk Label
                          </label>
                          <input
                            type="text"
                            value={activeCms.leadEngineerName}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, leadEngineerName: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Islamabad Office Address
                          </label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.islamabadAddress}
                            onChange={(e) => {
                              const nextIsb = e.target.value;
                              patchCms((p) => ({
                                ...p,
                                address: `${p.pageExtras.skarduAddress} · ${nextIsb}`,
                                pageExtras: { ...p.pageExtras, islamabadAddress: nextIsb },
                              }));
                            }}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Skardu Office Address
                          </label>
                          <input
                            type="text"
                            value={activeCms.pageExtras.skarduAddress}
                            onChange={(e) => {
                              const nextSkd = e.target.value;
                              patchCms((p) => ({
                                ...p,
                                address: `${nextSkd} · ${p.pageExtras.islamabadAddress}`,
                                pageExtras: { ...p.pageExtras, skarduAddress: nextSkd },
                              }));
                            }}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Business Hours</label>
                          <input
                            type="text"
                            value={activeCms.hours}
                            onChange={(e) => patchCms((p) => ({ ...p, hours: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Google Maps Listing URL
                        </label>
                        <input
                          type="url"
                          value={activeCms.googleMapsUrl}
                          onChange={(e) =>
                            patchCms((p) => ({ ...p, googleMapsUrl: e.target.value }))
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Footer Bio / About
                          </label>
                          <textarea
                            rows={2}
                            value={activeCms.footerDescription}
                            onChange={(e) =>
                              patchCms((p) => ({ ...p, footerDescription: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>
                        <div className="space-y-2.5">
                          <div>
                            <label className="block text-xs font-semibold mb-1">
                              Footer Copyright
                            </label>
                            <input
                              type="text"
                              value={activeCms.footerCopyright}
                              onChange={(e) =>
                                patchCms((p) => ({ ...p, footerCopyright: e.target.value }))
                              }
                              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold mb-1">
                              Footer Tagline
                            </label>
                            <input
                              type="text"
                              value={activeCms.footerSubtext}
                              onChange={(e) =>
                                patchCms((p) => ({ ...p, footerSubtext: e.target.value }))
                              }
                              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* CMS SUBTAB 5: AI SUPPORT AGENT TRAINING & CONFIGURATION */}
                {cmsSection === 'agent' && (
                  <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <MessageSquareText className="w-5 h-5 text-[#0057A8] dark:text-[#F0AC00]" />
                        <div>
                          <h2 className="text-base font-display font-bold">
                            AI Support Agent & Business Training
                          </h2>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Powers the floating “{activeCms.pageExtras.agentButtonLabel || 'Talk to our Agent'}”
                            chat widget strictly for {activeCms.companyName}.
                          </p>
                        </div>
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeCms.pageExtras.agentEnabled}
                          onChange={(e) =>
                            patchCms((p) => ({
                              ...p,
                              pageExtras: { ...p.pageExtras, agentEnabled: e.target.checked },
                            }))
                          }
                          className="rounded"
                        />
                        Enable Floating Agent Button
                      </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Floating Notification Text
                        </label>
                        <input
                          type="text"
                          value={activeCms.pageExtras.agentButtonLabel}
                          onChange={(e) =>
                            patchCms((p) => ({
                              ...p,
                              pageExtras: { ...p.pageExtras, agentButtonLabel: e.target.value },
                            }))
                          }
                          placeholder="Talk to our Agent"
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Agent Title</label>
                        <input
                          type="text"
                          value={activeCms.pageExtras.agentName}
                          onChange={(e) =>
                            patchCms((p) => ({
                              ...p,
                              pageExtras: { ...p.pageExtras, agentName: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Agent Subtitle</label>
                        <input
                          type="text"
                          value={activeCms.pageExtras.agentSubtitle}
                          onChange={(e) =>
                            patchCms((p) => ({
                              ...p,
                              pageExtras: { ...p.pageExtras, agentSubtitle: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Opening Greeting Message
                      </label>
                      <input
                        type="text"
                        value={activeCms.pageExtras.agentGreeting}
                        onChange={(e) =>
                          patchCms((p) => ({
                            ...p,
                            pageExtras: { ...p.pageExtras, agentGreeting: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="block text-xs font-semibold">
                          Business Knowledge & Training Instructions (Used by Backend Gemini Agent)
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playKeyClick(3);
                            patchCms((p) => ({
                              ...p,
                              pageExtras: {
                                ...p.pageExtras,
                                agentTrainingPrompt: DEFAULT_AGENT_TRAINING_PROMPT,
                              },
                            }));
                            notify('Loaded official Pak Macron PDF company profile into AI Agent training.');
                          }}
                          className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Reset to Official PDF Profile
                        </button>
                      </div>
                      <textarea
                        rows={11}
                        value={activeCms.pageExtras.agentTrainingPrompt}
                        onChange={(e) =>
                          patchCms((p) => ({
                            ...p,
                            pageExtras: { ...p.pageExtras, agentTrainingPrompt: e.target.value },
                          }))
                        }
                        placeholder="Add FAQs, pricing ranges, warranties, office timings, or specific project notes..."
                        className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-xs leading-relaxed font-mono"
                      />
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        All changes auto-save and are read securely by the server-side Gemini endpoint,
                        alongside your live Equipment catalog, Projects list, and Islamabad/Skardu contact info.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* === TAB 3: BOOKINGS & QUICK ENTRY LEADS === */}
            {tab === 'bookings' && (
              <div className="space-y-6">
                {/* Section A: Website Contact Popup Inquiries */}
                <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#0057A8] dark:text-[#F0AC00]" />
                      <h2 className="text-base font-display font-bold">
                        Contact Popup Inquiries
                      </h2>
                    </div>
                    <span className="font-mono text-xs text-slate-500">
                      {filteredLeads.length} inquiries
                    </span>
                  </div>

                  {filteredLeads.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No contact popup inquiries yet. Messages submitted from the floating side
                      contact card appear automatically here.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {filteredLeads.map((ld) => {
                        const phoneDigits = (ld.phone || '').replace(/\D/g, '');
                        const waNumber = phoneDigits.startsWith('0')
                          ? `92${phoneDigits.slice(1)}`
                          : phoneDigits;
                        return (
                          <div
                            key={ld.id}
                            className="p-4 sm:px-6 flex flex-wrap items-start justify-between gap-4"
                          >
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                  {ld.fullName}
                                </p>
                                {ld.company && (
                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    · {ld.company}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-mono text-[#0057A8] dark:text-[#F0AC00]">
                                <span>{ld.email}</span>
                                {ld.phone && <span className="text-slate-600 dark:text-slate-300">{ld.phone}</span>}
                              </div>
                              {ld.message ? (
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-0.5 max-w-2xl">
                                  “{ld.message}”
                                </p>
                              ) : (
                                <p className="text-[11px] text-slate-500">Interest: {ld.interest}</p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {waNumber && (
                                <a
                                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                                    `Assalam-o-Alaikum ${ld.fullName}, thank you for contacting ${activeCms.companyName}.`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366]/15 text-emerald-700 dark:text-emerald-400 text-xs font-semibold hover:bg-[#25D366]/25"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  WhatsApp
                                </a>
                              )}
                              <a
                                href={`mailto:${ld.email}?subject=${encodeURIComponent(
                                  `${activeCms.companyName} — Reply to your inquiry`
                                )}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0057A8]/10 text-[#0057A8] dark:text-[#F0AC00] text-xs font-semibold hover:bg-[#0057A8]/20"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                Email
                              </a>
                              <button
                                type="button"
                                onClick={() => void deleteQuickLead(ld.id)}
                                aria-label={`Delete lead ${ld.fullName}`}
                                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Section B: Full Survey Bookings & Orders */}
                <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <h2 className="text-base font-display font-bold">
                      Customer Site Surveys & Equipment Orders
                    </h2>
                    <span className="font-mono text-xs text-slate-500">
                      {filteredBookings.length} bookings
                    </span>
                  </div>

                  {filteredBookings.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      No survey bookings submitted yet. Every form filled inside the transparent
                      Booking Popup arrives directly here.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {filteredBookings.map((bk: BookingRecord) => (
                        <div
                          key={bk.id}
                          className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono font-bold text-[#0057A8] dark:text-[#F0AC00]">
                                {bk.refCode}
                              </span>
                              <span className="text-slate-300">·</span>
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {bk.fullName}
                              </span>
                              <span className="text-slate-300">·</span>
                              <span className="font-mono text-slate-600 dark:text-slate-300">
                                {bk.phone}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {bk.serviceType} · {bk.area} ·{' '}
                              <span className="font-mono">
                                {bk.preferredDate} {bk.timeSlot}
                              </span>
                            </p>
                            {(bk.specSummary || bk.itemsSummary || bk.notes) && (
                              <p className="text-xs text-slate-500 line-clamp-2">
                                {[bk.specSummary, bk.itemsSummary, bk.notes]
                                  .filter(Boolean)
                                  .join(' | ')}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={`https://wa.me/${bk.phone.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-lg bg-[#25D366]/15 text-[#16A34A] hover:bg-[#25D366]/25"
                              title="Reply on WhatsApp"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                            <select
                              value={bk.status}
                              aria-label={`Status for ${bk.refCode}`}
                              onChange={(e) =>
                                void updateBookingStatus(
                                  bk.id,
                                  e.target.value as BookingRecord['status']
                                )
                              }
                              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => void deleteBooking(bk.id)}
                              aria-label={`Delete ${bk.refCode}`}
                              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* === TAB 4: EQUIPMENT MANAGER (ADD + INLINE EDIT) === */}
            {tab === 'equipment' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSaveEquipment}
                  className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-display font-bold flex items-center gap-2">
                      {editingEqId ? (
                        <Pencil className="w-4 h-4 text-[#0057A8] dark:text-[#F0AC00]" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#0057A8] dark:text-[#F0AC00]" />
                      )}
                      {editingEqId ? 'Edit Equipment Item' : 'Add New Equipment Item'}
                    </h2>
                    {editingEqId && (
                      <button
                        type="button"
                        onClick={resetEquipmentForm}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    required
                    value={eqName}
                    onChange={(e) => setEqName(e.target.value)}
                    placeholder="Product Name (e.g. 600W Bifacial Solar Panel)"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <select
                      value={eqCategory}
                      onChange={(e) =>
                        setEqCategory(e.target.value as EquipmentProduct['category'])
                      }
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    >
                      <option value="Solar Panels">Solar Panels</option>
                      <option value="Inverters">Inverters</option>
                      <option value="Batteries">Batteries</option>
                      <option value="Mounting & Protection">Mounting & Protection</option>
                    </select>

                    <input
                      type="text"
                      required
                      value={eqBrand}
                      onChange={(e) => setEqBrand(e.target.value)}
                      placeholder="Brand"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                  </div>

                  <input
                    type="text"
                    required
                    value={eqSpec}
                    onChange={(e) => setEqSpec(e.target.value)}
                    placeholder="Key Specs (e.g. 22.8% Eff · Dual MPPT)"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />

                  <div className="grid grid-cols-3 gap-2.5">
                    <input
                      type="number"
                      required
                      min={0}
                      value={eqPrice}
                      onChange={(e) => setEqPrice(e.target.value)}
                      placeholder="Price PKR"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono"
                    />
                    <input
                      type="text"
                      required
                      value={eqUnit}
                      onChange={(e) => setEqUnit(e.target.value)}
                      placeholder="per unit"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={eqWarranty}
                      onChange={(e) => setEqWarranty(e.target.value)}
                      placeholder="Warranty"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                  </div>

                  <textarea
                    rows={2}
                    required
                    value={eqDesc}
                    onChange={(e) => setEqDesc(e.target.value)}
                    placeholder="Short product description..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />

                  <ImageFieldControl
                    label="Equipment Photo"
                    value={eqImage}
                    uploading={uploadingField === 'new-eq'}
                    onChange={setEqImage}
                    onUpload={(f) => handleUploadWithKey(f, 'new-eq', setEqImage)}
                  />

                  <button
                    type="submit"
                    disabled={busy || uploadingField === 'new-eq'}
                    className="w-full py-2.5 rounded-xl bg-[#F0AC00] hover:bg-[#D99500] text-[#061830] text-xs font-bold transition-colors cursor-pointer"
                  >
                    {editingEqId ? 'Update Equipment' : 'Save Equipment'}
                  </button>
                </form>

                <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredEquipment.map((item) => (
                    <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-11 rounded-lg overflow-hidden bg-slate-200 shrink-0">
                          <SmartImage
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{item.name}</p>
                          <p className="text-xs text-slate-500 font-mono">
                            PKR {item.pricePkr.toLocaleString()} · {item.category}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditEquipment(item)}
                          aria-label={`Edit ${item.name}`}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#0057A8] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteEquipment(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* === TAB 5: PROJECTS MANAGER (MULTI-IMAGE 15+ PHOTOS + STATUS + DATE + REVIEW) === */}
            {tab === 'projects' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSaveProject}
                  className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-display font-bold flex items-center gap-2">
                      {editingProjId ? (
                        <Pencil className="w-4 h-4 text-[#0057A8] dark:text-[#F0AC00]" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#0057A8] dark:text-[#F0AC00]" />
                      )}
                      {editingProjId ? 'Edit Project & Gallery' : 'Add Project & Photo Gallery'}
                    </h2>
                    {editingProjId && (
                      <button
                        type="button"
                        onClick={resetProjectForm}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    required
                    value={prTitle}
                    onChange={(e) => setPrTitle(e.target.value)}
                    placeholder="Project Title (e.g. Tufail Colony Smart Solar Residence)"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={prLocation}
                      onChange={(e) => setPrLocation(e.target.value)}
                      placeholder="Location"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                    <select
                      value={prSector}
                      onChange={(e) => setPrSector(e.target.value as ProjectCase['sector'])}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    >
                      <option value="Residential">Residential</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Industrial">Industrial</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <select
                      value={prStatus}
                      onChange={(e) =>
                        setPrStatus(e.target.value as NonNullable<ProjectCase['status']>)
                      }
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold"
                    >
                      <option value="Completed">Status: Completed</option>
                      <option value="In Progress">Status: In Progress</option>
                      <option value="Pending">Status: Pending</option>
                    </select>
                    <input
                      type="text"
                      value={prCompletionDate}
                      onChange={(e) => setPrCompletionDate(e.target.value)}
                      placeholder="Date (e.g. November 2025)"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <input
                      type="number"
                      required
                      min={0}
                      value={prKw}
                      onChange={(e) => setPrKw(e.target.value)}
                      placeholder="kW"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono"
                    />
                    <input
                      type="number"
                      required
                      min={0}
                      step="0.1"
                      value={prKwh}
                      onChange={(e) => setPrKwh(e.target.value)}
                      placeholder="kWh"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono"
                    />
                    <input
                      type="text"
                      required
                      value={prYear}
                      onChange={(e) => setPrYear(e.target.value)}
                      placeholder="Year"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <input
                    type="text"
                    required
                    value={prMwh}
                    onChange={(e) => setPrMwh(e.target.value)}
                    placeholder="Annual Output (e.g. 22.4 MWh / yr)"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />

                  <input
                    type="text"
                    required
                    value={prSavings}
                    onChange={(e) => setPrSavings(e.target.value)}
                    placeholder="Key Outcome Headline (e.g. 92% Bill Reduction)"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />

                  <textarea
                    rows={3}
                    value={prFullDesc}
                    onChange={(e) => setPrFullDesc(e.target.value)}
                    placeholder="Detailed Project Description (equipment used, mounting, inverter & battery notes)..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />

                  <ImageFieldControl
                    label="Primary Cover Photo"
                    value={prImage}
                    uploading={uploadingField === 'new-proj'}
                    onChange={setPrImage}
                    onUpload={(f) => handleUploadWithKey(f, 'new-proj', setPrImage)}
                  />

                  {/* Multi-Photo Gallery Uploader (Up to 20 photos — e.g. 10–15 installation shots) */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold flex items-center gap-1.5">
                        <Images className="w-3.5 h-3.5 text-[#0057A8] dark:text-[#F0AC00]" />
                        Project Gallery ({prGallery.length} / 20 photos)
                      </span>
                      <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0057A8] hover:bg-[#004487] text-white text-[11px] font-semibold whitespace-nowrap">
                        <Upload className="w-3 h-3" />
                        {bulkUploadProgress || 'Upload 10–15 Photos'}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          disabled={uploadingField === 'proj-gallery'}
                          onChange={(e) => {
                            void handleBulkGalleryUpload(e.target.files);
                            e.target.value = '';
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {prGallery.length > 0 && (
                      <div className="grid grid-cols-5 gap-1.5 pt-1">
                        {prGallery.map((gImg, gIdx) => (
                          <div
                            key={`${gImg}-${gIdx}`}
                            className="relative aspect-square rounded-lg overflow-hidden bg-slate-200 group"
                          >
                            <SmartImage
                              src={gImg}
                              alt={`Gallery ${gIdx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              aria-label="Remove gallery photo"
                              onClick={() =>
                                setPrGallery((prev) => prev.filter((_, idx) => idx !== gIdx))
                              }
                              className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center opacity-85 hover:opacity-100"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Optional Client Review Section */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                    <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      Optional Client Review (shown in project popup only if filled)
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={prReviewAuthor}
                        onChange={(e) => setPrReviewAuthor(e.target.value)}
                        placeholder="Client Name"
                        className="col-span-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                      />
                      <select
                        value={prReviewRating}
                        onChange={(e) => setPrReviewRating(e.target.value)}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 text-xs font-mono"
                      >
                        <option value="5">5★</option>
                        <option value="4">4★</option>
                        <option value="3">3★</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={prReviewQuote}
                      onChange={(e) => setPrReviewQuote(e.target.value)}
                      placeholder="Client feedback quote (leave blank to hide review)..."
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy || Boolean(uploadingField)}
                    className="w-full py-2.5 rounded-xl bg-[#F0AC00] hover:bg-[#D99500] text-[#061830] text-xs font-bold transition-colors cursor-pointer"
                  >
                    {editingProjId ? 'Update Project' : 'Save Project'}
                  </button>
                </form>

                <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredProjects.map((proj) => {
                    const photoCount = Math.max(
                      1,
                      new Set([proj.image, ...(proj.galleryImages || [])].filter(Boolean)).size
                    );
                    return (
                      <div key={proj.id} className="p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-16 h-12 rounded-lg overflow-hidden bg-slate-200 shrink-0">
                            <SmartImage
                              src={proj.image}
                              alt={proj.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold truncate">{proj.title}</p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  proj.status === 'In Progress'
                                    ? 'bg-amber-100 text-amber-800'
                                    : proj.status === 'Pending'
                                      ? 'bg-sky-100 text-sky-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {proj.status || 'Completed'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-mono">
                              {proj.location} · {proj.capacityKw} kW · {photoCount} photo(s) ·{' '}
                              {proj.completionDate || proj.year}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditProject(proj)}
                            aria-label={`Edit ${proj.title}`}
                            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#0057A8] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteProject(proj.id)}
                            aria-label={`Delete ${proj.title}`}
                            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* === TAB 6: GOOGLE MAPS REVIEWS MANAGER (ADD + EDIT) === */}
            {tab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSaveReview}
                  className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-display font-bold flex items-center gap-2">
                      <Star className="w-4 h-4 text-[#F0AC00]" />
                      {editingReviewId ? 'Edit Google Maps Review' : 'Add Google Maps Review'}
                    </h2>
                    {editingReviewId && (
                      <button
                        type="button"
                        onClick={resetReviewForm}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    required
                    value={rvName}
                    onChange={(e) => setRvName(e.target.value)}
                    placeholder="Reviewer Full Name"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={rvLocation}
                      onChange={(e) => setRvLocation(e.target.value)}
                      placeholder="City / Project Location"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                    <select
                      value={rvRating}
                      onChange={(e) => setRvRating(e.target.value)}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono"
                    >
                      <option value="5">5.0 Stars</option>
                      <option value="4">4.0 Stars</option>
                      <option value="3">3.0 Stars</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={rvQuote}
                    onChange={(e) => setRvQuote(e.target.value)}
                    placeholder="Paste exact review text from Google Maps..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={rvDateLabel}
                    onChange={(e) => setRvDateLabel(e.target.value)}
                    placeholder="Source Label (e.g. Verified Google Maps Review)"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />
                  <input
                    type="url"
                    required
                    value={rvUrl}
                    onChange={(e) => setRvUrl(e.target.value)}
                    placeholder="Direct Google Maps / Review URL"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {editingReviewId ? 'Update Review' : 'Save Google Review'}
                  </button>
                </form>

                <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredReviews.map((rv) => (
                    <div key={rv.id} className="p-4 flex items-start justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold">{rv.name}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500">{rv.location}</span>
                          <span className="text-amber-500 font-mono font-bold">
                            ★ {rv.rating}.0
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {rv.quote}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditReview(rv)}
                          aria-label={`Edit review by ${rv.name}`}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#0057A8] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void upsertReview({ ...rv, visible: !rv.visible })}
                          title={rv.visible ? 'Hide from Homepage' : 'Show on Homepage'}
                          className={`p-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer ${
                            rv.visible ? 'text-emerald-600' : 'text-slate-400'
                          }`}
                        >
                          {rv.visible ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => void deleteReview(rv.id)}
                          aria-label={`Delete review by ${rv.name}`}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* === TAB 7: BACKUP, RECOVERY & CREDENTIALS === */}
            {tab === 'backup' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                  <h2 className="text-base font-display font-bold">Export Full JSON Backup</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Downloads a complete <span className="font-mono">.json</span> snapshot of all CMS
                    text, photos, equipment, projects, Google reviews, quick leads, bookings, quotes,
                    and uploaded images for instant recovery.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleExportJson()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download JSON Backup
                  </button>
                </div>

                <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                  <h2 className="text-base font-display font-bold">Restore from JSON Backup</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Upload a saved <span className="font-mono">pak-macron-backup-*.json</span> file to
                    recover all pages, records, and project galleries.
                  </p>
                  <input
                    ref={restoreInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={(e) => void handleRestoreJson(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => restoreInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F0AC00] hover:bg-[#D99500] text-[#061830] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <CloudUpload className="w-4 h-4" />
                    Upload & Restore JSON
                  </button>
                </div>

                {/* Authorized Client Google Accounts for Live Cloud Database */}
                <div className="lg:col-span-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-display font-bold flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-[#0057A8] dark:text-[#F0AC00]" />
                        Authorized Client Google Accounts (Live Cloud Database)
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Only authorized Google accounts write changes directly to Firebase Firestore so updates appear permanently for every visitor.
                      </p>
                    </div>
                    {isAdmin && hasLocalDrafts && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSyncLocalToCloud()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Push Local Drafts to Live Cloud
                      </button>
                    )}
                  </div>

                  {isSuperAdmin ? (
                    <div className="space-y-5">
                      {/* Logged Admin Sign-In Attempts & Pending Client Requests */}
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-[#0057A8] dark:text-[#F0AC00]" />
                            Client Google Login Attempts &amp; Access Requests ({accessRequests.length})
                          </h3>
                          <span className="text-[11px] text-slate-500">
                            Every non-admin Gmail that signs in at /admin is recorded here
                          </span>
                        </div>

                        {accessRequests.length === 0 ? (
                          <p className="text-xs text-slate-500">
                            No unauthorized client Google sign-in attempts recorded yet.
                          </p>
                        ) : (
                          <div className="divide-y divide-slate-200 dark:divide-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                            {accessRequests.map((req) => (
                              <div
                                key={req.email}
                                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                              >
                                <div className="space-y-0.5 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                                      {req.email}
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        req.status === 'approved'
                                          ? 'bg-emerald-100 text-emerald-700'
                                          : 'bg-amber-100 text-amber-800'
                                      }`}
                                    >
                                      {req.status === 'approved' ? 'Approved' : 'Pending Approval'}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-500">
                                    {req.displayName} · Domain: <span className="font-mono">{req.domain}</span> · {req.note}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  {req.status !== 'approved' && (
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => void handleApproveRequest(req)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                                    >
                                      <UserCheck className="w-3 h-3" />
                                      Approve Access
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void handleRejectRequest(req.email)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 text-[11px] font-semibold cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    Remove
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <form
                        onSubmit={handleAuthorizeClientEmail}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-3"
                      >
                        <input
                          type="email"
                          required
                          value={clientEmailInput}
                          onChange={(e) => setClientEmailInput(e.target.value)}
                          placeholder="Client or 2nd test Gmail (e.g. client@gmail.com)"
                          className="sm:col-span-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={clientLabelInput}
                          onChange={(e) => setClientLabelInput(e.target.value)}
                          placeholder="Label (e.g. Client Director or Test Gmail)"
                          className="sm:col-span-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                        />
                        <button
                          type="submit"
                          disabled={busy}
                          className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-bold cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Authorize Client Gmail
                        </button>
                      </form>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800">
                        <div className="px-4 py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-mono font-semibold">hasnainqura11@gmail.com</span>
                            <span className="ml-2 text-[11px] text-emerald-600 font-semibold">
                              Owner (Super Admin)
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400">Permanent</span>
                        </div>
                        <div className="px-4 py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-mono font-semibold">hasnainali.hasnainq11@gmail.com</span>
                            <span className="ml-2 text-[11px] text-emerald-600 font-semibold">
                              Owner (Super Admin)
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400">Permanent</span>
                        </div>
                        <div className="px-4 py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-mono font-semibold">hasnainaliqura@gmail.com</span>
                            <span className="ml-2 text-[11px] text-emerald-600 font-semibold">
                              Owner (Super Admin)
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400">Permanent</span>
                        </div>
                        {adminEmails.map((ae) => (
                          <div
                            key={ae.email}
                            className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <span className="font-mono font-semibold">{ae.email}</span>
                              {ae.label && (
                                <span className="ml-2 text-[11px] text-slate-500">
                                  · {ae.label}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleRevokeClientEmail(ae.email)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-[11px] font-semibold cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
                      <span>
                        {isAdmin
                          ? `Connected as authorized Cloud Admin (${user?.email}). Only the owner Google accounts can add or remove other Gmail addresses.`
                          : 'Sign in with your owner Google account (hasnainqura11@gmail.com, hasnainali.hasnainq11@gmail.com, or hasnainaliqura@gmail.com) to authorize client Gmail accounts for Live Cloud editing.'}
                      </span>
                      {!isAdmin && (
                        <button
                          type="button"
                          onClick={() => void handleGoogleSignIn()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-bold cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          Sign in with Google
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                  <h2 className="text-base font-display font-bold flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#0057A8] dark:text-[#F0AC00]" />
                    Local Preview Login Credentials
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Used only for offline/preview access on this browser. For live website publishing across all devices, use Authorized Google Sign-In above.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      value={newDemoEmail}
                      onChange={(e) => setNewDemoEmail(e.target.value)}
                      placeholder="Admin Email"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                    <div className="relative">
                      <input
                        type={showSettingsPassword ? 'text' : 'password'}
                        value={newDemoPassword}
                        onChange={(e) => setNewDemoPassword(e.target.value)}
                        placeholder="Admin Password"
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-3 pr-9 py-2 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSettingsPassword((prev) => !prev)}
                        aria-label={showSettingsPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                      >
                        {showSettingsPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      updateDemoCredentials(newDemoEmail, newDemoPassword);
                      soundEngine.playSuccessChime();
                      notify('Updated local preview email & password.');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#12161E] dark:bg-white text-white dark:text-[#12161E] text-xs font-semibold cursor-pointer"
                  >
                    Save Local Credentials
                  </button>
                </div>

                {backupLogs.length > 0 && (
                  <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-2.5 text-xs">
                    <h2 className="text-base font-display font-bold">Recent Snapshot History</h2>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {backupLogs.slice(0, 5).map((bk) => (
                        <div key={bk.id} className="py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold">{bk.label}</span>
                          <span className="font-mono text-slate-500">{bk.recordCount} records</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {quotes.length > 0 && (
                  <div className="lg:col-span-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
                    <h2 className="text-base font-display font-bold">
                      Saved Calculator Quotes ({quotes.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      {quotes.slice(0, 6).map((qt) => (
                        <div
                          key={qt.id}
                          className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 space-y-1"
                        >
                          <p className="font-semibold truncate">{qt.title}</p>
                          <p className="font-mono text-[#0057A8] dark:text-[#F0AC00]">
                            {qt.recommendedKw} kW · {qt.panelCount} panels · {qt.batteryKwh} kWh
                          </p>
                          <p className="text-slate-500">
                            Est. PKR {qt.estimatedBudgetPkr.toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
