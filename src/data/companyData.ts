export const COMPANY_INFO = {
  name: 'Pak Macron Engineering Services Pvt. Ltd.',
  shortName: 'Pak Macron',
  city: 'Islamabad & Skardu, Pakistan',
  address: 'Near BMC Hotel, College Road, Skardu · Plaza Road E, Naval Anchorage, Islamabad',
  islamabadAddress: 'Plaza Road E, Naval Anchorage, Islamabad',
  skarduAddress: 'Near BMC Hotel, College Road, Skardu',
  whatsappNumber: '+92 342 2900942',
  whatsappHref: 'https://wa.me/923422900942',
  whatsappDigits: '923422900942',
  hours: '9:00 AM – 5:00 PM (Mon – Sat)',
  foundedYear: 2018,
  yearsInBusiness: 8,
  totalCapacityCompleted: '3.5+ Megawatts',
  leadEngineer: {
    name: 'Pak Macron Engineering Team',
    role: 'Solar & Electrical Engineering Desk',
    experience: '8+ Years Experience',
    bio: 'A dedicated, skilled team of engineers and technicians delivering high-performance on-grid, off-grid, and hybrid solar installations, electrical maintenance, and responsive after-sales support across Pakistan.',
  },
};

export const BRAND_ASSETS = {
  logoPath: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_3.17.24_PM_57067781.jpeg',
  images: {
    skarduVilla: '/src/assets/images/skardu_solar_villa_1796466264784.jpg',
    commercialArray: '/src/assets/images/commercial_solar_array_1796466263216.jpg',
    equipmentShowroom: '/src/assets/images/solar_equipment_showroom_1796466263101.jpg',
    engineerInspection: '/src/assets/images/solar_engineer_inspection_1796466264727.jpg',
    panelDetail: '/src/assets/images/monocrystalline_panel_detail_1796466264715.jpg',
    industrialMicrogrid: '/src/assets/images/industrial_microgrid_skardu_1796466265140.jpg',
  },
};

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  segment: 'Residential' | 'Commercial' | 'Industrial' | 'Engineering';
  summary: string;
  deliverables: string[];
  typicalCapacity: string;
  image: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'solar-power-solutions',
    index: '01',
    title: 'Solar Power Solutions (On-Grid, Off-Grid & Hybrid)',
    segment: 'Commercial',
    summary:
      'Turnkey design, installation, and commissioning of megawatt-scale and branch-wide solar systems for banks, embassies, hospitals, defense garrisons, and residences nationwide.',
    deliverables: [
      'On-grid, off-grid, and hybrid solar PV engineering',
      'Multi-branch institutional rollouts (200+ bank branches)',
      'Lithium & deep-cycle storage integration',
      'High-wind & snow-load mounting structures',
    ],
    typicalCapacity: '10 kW – 350+ kW',
    image: BRAND_ASSETS.images.commercialArray,
  },
  {
    id: 'solar-pumping-thermal',
    index: '02',
    title: 'Solar Pumping & Thermal Systems',
    segment: 'Industrial',
    summary:
      'High-capacity solar water pumping installations and solar geyser solutions deployed across Skardu, Khaplu, Gilgit, and Risalpur for brigades, colleges, and agriculture programs.',
    deliverables: [
      '10 HP to 50 HP (10 kW – 55 kW) solar pumping arrays',
      'Direct-drive VFD motor & borehole controller setup',
      'Solar geyser & institutional hot-water systems',
      'Rural & high-altitude community water execution',
    ],
    typicalCapacity: '3 kW – 55 kW (50 HP)',
    image: BRAND_ASSETS.images.industrialMicrogrid,
  },
  {
    id: 'electrical-maintenance',
    index: '03',
    title: 'Electrical System Maintenance & Engineering',
    segment: 'Engineering',
    summary:
      'Long-term electrical maintenance term contracts, aviation & tower systems (RRB & RTC Tower), fire alarm installations, and critical facility upkeep across Pakistan.',
    deliverables: [
      'Term electrical maintenance contracts (JS HQ & NLI)',
      'Complete fire alarm system commissioning',
      'Aviation RRB & RTC tower electrical execution',
      'Thermal diagnostics, protection & earthing audits',
    ],
    typicalCapacity: 'Institutional & Term O&M',
    image: BRAND_ASSETS.images.engineerInspection,
  },
  {
    id: 'design-after-sales',
    index: '04',
    title: 'Project Design, Implementation & After-Sales Support',
    segment: 'Residential',
    summary:
      'End-to-end engineering from Islamabad and Skardu offices—overcoming geographic and logistical challenges with responsive after-sales service and Tier-1 equipment.',
    deliverables: [
      'Comprehensive site survey & engineering BoQ',
      'Turnkey nationwide logistics & commissioning',
      'Residential hybrid systems (12 kW – 20+ kW)',
      'Dedicated after-sales support & preventive maintenance',
    ],
    typicalCapacity: '3.5+ MW Proven Delivery',
    image: BRAND_ASSETS.images.skarduVilla,
  },
];

export interface EquipmentProduct {
  id: string;
  name: string;
  category: 'Solar Panels' | 'Inverters' | 'Batteries' | 'Mounting & Protection';
  brand: string;
  specHighlight: string;
  warranty: string;
  pricePkr: number;
  unitLabel: string;
  description: string;
  image: string;
  inStock: boolean;
}

export const EQUIPMENT_CATALOG: EquipmentProduct[] = [
  {
    id: 'panel-topcon-585',
    name: '585W N-Type TOPCon Bifacial Module',
    category: 'Solar Panels',
    brand: 'Tier-1 Mono',
    specHighlight: '22.6% Efficiency · Bifacial Dual-Glass',
    warranty: '12 Yr Product / 30 Yr Output',
    pricePkr: 24500,
    unitLabel: 'per panel',
    description:
      'Tier-1 N-Type monocrystalline bifacial module deployed across high-irradiance sites from Islamabad to Skardu and Khaplu.',
    image: BRAND_ASSETS.images.panelDetail,
    inStock: true,
  },
  {
    id: 'panel-mono-550',
    name: '550W Half-Cut Monocrystalline PERC',
    category: 'Solar Panels',
    brand: 'Tier-1 Mono',
    specHighlight: '21.3% Efficiency · 5400 Pa Snow Load',
    warranty: '12 Yr Product / 25 Yr Output',
    pricePkr: 21800,
    unitLabel: 'per panel',
    description:
      'Reinforced anodized frame rated for mountain snow loads, wind gusts, and multi-branch commercial rooftops.',
    image: BRAND_ASSETS.images.commercialArray,
    inStock: true,
  },
  {
    id: 'inv-hybrid-8kw',
    name: '8 kW – 12 kW IP65 Dual-MPPT Hybrid Inverter',
    category: 'Inverters',
    brand: 'Hybrid Series',
    specHighlight: '48V Battery · Dual AC Out · Generator Port',
    warranty: '5 Yr Service & Replacement',
    pricePkr: 285000,
    unitLabel: 'per unit',
    description:
      'IP65 weather-sealed hybrid inverter engineered for banking branches, residences, and institutional backup power.',
    image: BRAND_ASSETS.images.equipmentShowroom,
    inStock: true,
  },
  {
    id: 'inv-hybrid-15kw',
    name: '15 kW – 50 kW Three-Phase Hybrid & On-Grid Inverter',
    category: 'Inverters',
    brand: 'Commercial Grid',
    specHighlight: '380V 3-Phase · Scalable Parallel Architecture',
    warranty: '5 Yr Comprehensive',
    pricePkr: 545000,
    unitLabel: 'per unit',
    description:
      'Commercial three-phase inverter platform powering hospitals, embassies, garrisons, and megawatt-scale institutional microgrids.',
    image: BRAND_ASSETS.images.equipmentShowroom,
    inStock: true,
  },
  {
    id: 'bat-lifepo4-5kwh',
    name: '5.12 kWh 51.2V 100Ah LiFePO4 Lithium Pack',
    category: 'Batteries',
    brand: 'A-Grade LiFePO4',
    specHighlight: '6,000+ Cycles · Smart BMS · Rack/Wall Mount',
    warranty: '7 Yr / 6,000 Cycles',
    pricePkr: 245000,
    unitLabel: 'per module',
    description:
      'Long-life lithium iron phosphate storage module with CAN/RS485 BMS telemetry for zero-downtime institutional and residential systems.',
    image: BRAND_ASSETS.images.equipmentShowroom,
    inStock: true,
  },
  {
    id: 'bat-tubular-230',
    name: '230Ah 12V Tall Tubular Solar Battery',
    category: 'Batteries',
    brand: 'Deep-Cycle Lead',
    specHighlight: 'High Reserve · Heavy Plate Grid',
    warranty: '18 Months Warranty',
    pricePkr: 64000,
    unitLabel: 'per battery',
    description:
      'Heavy-duty deep-cycle storage battery suited for rural branches, pumping controllers, and residential backup banks.',
    image: BRAND_ASSETS.images.skarduVilla,
    inStock: true,
  },
  {
    id: 'mount-l2-galv',
    name: 'Hot-Dip Galvanized Elevated L2 Roof Structure',
    category: 'Mounting & Protection',
    brand: 'Pak Macron Fab',
    specHighlight: '14-Gauge GI · High Wind & Snow Rated',
    warranty: '15 Yr Structural',
    pricePkr: 14500,
    unitLabel: 'per 2-panel bay',
    description:
      'Custom fabricated hot-dip galvanized steel racking with SS304 hardware for commercial and institutional rooftops.',
    image: BRAND_ASSETS.images.panelDetail,
    inStock: true,
  },
  {
    id: 'prot-dc-ac-box',
    name: 'Pre-Wired DC/AC SPD & Earthing Protection Kit',
    category: 'Mounting & Protection',
    brand: 'Schneider / Chint',
    specHighlight: '1000V DC SPD · Copper Earthing · Isolators',
    warranty: '3 Yr Component',
    pricePkr: 38000,
    unitLabel: 'complete kit',
    description:
      'Complete electrical protection board including Type-II DC/AC surge arrestors, breakers, isolators, and copper earthing assembly.',
    image: BRAND_ASSETS.images.engineerInspection,
    inStock: true,
  },
];

export interface ProjectCase {
  id: string;
  title: string;
  location: string;
  sector: 'Residential' | 'Commercial' | 'Industrial';
  status?: 'Completed' | 'In Progress' | 'Pending';
  capacityKw: number;
  storageKwh: number;
  annualMwh: string;
  savingsNote: string;
  fullDescription?: string;
  year: string;
  completionDate?: string;
  image: string;
  galleryImages?: string[];
  clientReviewAuthor?: string;
  clientReviewQuote?: string;
  clientReviewRating?: number;
}

export const PROJECTS: ProjectCase[] = [
  {
    id: 'paf-base-qadri-331kw',
    title: 'PAF Base Qadri — 331 kW Solar Hybrid System',
    location: 'PAF Base Qadri, Skardu',
    sector: 'Industrial',
    status: 'Completed',
    capacityKw: 331,
    storageKwh: 320,
    annualMwh: '545 MWh / yr',
    savingsNote: 'Full Design, Installation & Commissioning at PAF Base Qadri',
    fullDescription:
      'Designing, installation, and commissioning of a 331 kW high-altitude Solar Hybrid System at PAF Base Qadri, Skardu—complemented by an additional 180 kW Solar Hybrid installation (511 kW combined site footprint).',
    year: '2025',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.industrialMicrogrid,
    galleryImages: [
      BRAND_ASSETS.images.industrialMicrogrid,
      BRAND_ASSETS.images.commercialArray,
      BRAND_ASSETS.images.panelDetail,
    ],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'embassy-korea-islamabad-250kw',
    title: 'Embassy of Korea — 250 kW Solar On-Grid System',
    location: 'Diplomatic Enclave, Islamabad',
    sector: 'Commercial',
    status: 'Completed',
    capacityKw: 250,
    storageKwh: 0,
    annualMwh: '395 MWh / yr',
    savingsNote: 'Turnkey Diplomatic Enclave On-Grid Execution',
    fullDescription:
      'Designing, installation, and commissioning of a 250 kW commercial Solar On-Grid System at the Embassy of Korea in Diplomatic Enclave, Islamabad, built to diplomatic facility engineering standards.',
    year: '2025',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.commercialArray,
    galleryImages: [
      BRAND_ASSETS.images.commercialArray,
      BRAND_ASSETS.images.panelDetail,
      BRAND_ASSETS.images.equipmentShowroom,
    ],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'hbl-microfinance-200-branches',
    title: 'HBL Microfinance Bank — 200+ Branches Solar Rollout',
    location: 'Nationwide Across Pakistan (200+ Branches)',
    sector: 'Commercial',
    status: 'Completed',
    capacityKw: 2400,
    storageKwh: 1200,
    annualMwh: '3,840 MWh / yr',
    savingsNote: '12 kW Hybrid at 200 Branches · 40 kW Lahore/Multan · 20 kW On-Grid × 10',
    fullDescription:
      'Multi-year nationwide solarization program for HBL Microfinance Bank: 12 kW Solar Hybrid Systems across 200 branches nationwide, 40 kW Hybrid Systems in Daroghywal (Lahore) & Multan branches, and 20 kW On-Grid Systems across 10 major branches.',
    year: '2025',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.equipmentShowroom,
    galleryImages: [
      BRAND_ASSETS.images.equipmentShowroom,
      BRAND_ASSETS.images.commercialArray,
      BRAND_ASSETS.images.engineerInspection,
    ],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'js-hq-chaklala-170kw',
    title: 'Joint Staff Headquarters — 170 kW & 100 kW Solar Hybrid',
    location: 'Chaklala Garrison, Rawalpindi',
    sector: 'Industrial',
    status: 'Completed',
    capacityKw: 270,
    storageKwh: 260,
    annualMwh: '428 MWh / yr',
    savingsNote: '170 kW Main + 100 kW Houses + Term Electrical Maintenance',
    fullDescription:
      'Installation and commissioning of a 170 kW Solar Hybrid System at Joint Staff Headquarters Chaklala Garrison Rawalpindi, 100 kW Solar Hybrid System for JS HQ Houses, and ongoing term-contract electrical maintenance work.',
    year: '2025',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.industrialMicrogrid,
    galleryImages: [
      BRAND_ASSETS.images.industrialMicrogrid,
      BRAND_ASSETS.images.engineerInspection,
    ],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'paf-base-qadri-180kw',
    title: 'PAF Base Qadri — 180 kW Solar Hybrid Phase II',
    location: 'PAF Base Qadri, Skardu',
    sector: 'Industrial',
    status: 'Completed',
    capacityKw: 180,
    storageKwh: 180,
    annualMwh: '295 MWh / yr',
    savingsNote: 'High-Altitude Hybrid Microgrid Commissioning',
    fullDescription:
      'Designing, installation, and commissioning of an additional 180 kW Solar Hybrid System at PAF Base Qadri Skardu supporting uninterrupted critical base loads.',
    year: '2024',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.panelDetail,
    galleryImages: [
      BRAND_ASSETS.images.panelDetail,
      BRAND_ASSETS.images.industrialMicrogrid,
    ],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'nli-centre-bonji-100kw',
    title: 'NLI Centre Bonji — 100 kW Solar Hybrid Maintenance',
    location: 'Bonji, Gilgit-Baltistan',
    sector: 'Industrial',
    status: 'Completed',
    capacityKw: 100,
    storageKwh: 100,
    annualMwh: '162 MWh / yr',
    savingsNote: 'Preventive & Corrective System Maintenance',
    fullDescription:
      'Complete electrical and photovoltaic maintenance of the 100 kW Solar Hybrid System at NLI Centre Bonji, ensuring continuous peak power availability.',
    year: '2024',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.engineerInspection,
    galleryImages: [BRAND_ASSETS.images.engineerInspection, BRAND_ASSETS.images.panelDetail],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'siachen-khaplu-pumping-55kw',
    title: '323 Brigade Siachen — 55 kW (50 HP) Solar Pumping',
    location: 'Khaplu, Gilgit-Baltistan',
    sector: 'Industrial',
    status: 'Completed',
    capacityKw: 55,
    storageKwh: 0,
    annualMwh: '92 MWh / yr',
    savingsNote: '50 HP High-Altitude Solar Pumping System',
    fullDescription:
      'Designing, installation, and commissioning of a heavy-duty 55 kW / 50 HP Solar Pumping System for 323 Brigade Siachen at Khaplu, engineered for sub-zero mountain terrain.',
    year: '2024',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.industrialMicrogrid,
    galleryImages: [BRAND_ASSETS.images.industrialMicrogrid, BRAND_ASSETS.images.panelDetail],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'aps-gilgit-50kw',
    title: 'APS Gilgit — 50 kW Solar Hybrid System',
    location: 'Gilgit, Gilgit-Baltistan',
    sector: 'Commercial',
    status: 'Completed',
    capacityKw: 50,
    storageKwh: 50,
    annualMwh: '82 MWh / yr',
    savingsNote: 'Clean Uninterrupted Campus Power',
    fullDescription:
      'Installation and commissioning of a 50 kW Solar Hybrid System at Army Public School (APS) Gilgit providing reliable daytime and backup power for academic blocks.',
    year: '2024',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.commercialArray,
    galleryImages: [BRAND_ASSETS.images.commercialArray, BRAND_ASSETS.images.equipmentShowroom],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'rhq-hospital-skardu-30kw',
    title: 'RHQ Hospital Skardu — 30 kW Solar Hybrid System',
    location: 'Skardu, Gilgit-Baltistan',
    sector: 'Commercial',
    status: 'Completed',
    capacityKw: 30,
    storageKwh: 30,
    annualMwh: '49 MWh / yr',
    savingsNote: 'Critical Healthcare Hybrid Backup · Plus 12 kW Abdullah Hospital',
    fullDescription:
      'Designing, installation, and commissioning of a 30 kW Solar Hybrid System at RHQ Hospital Skardu, alongside a 12 kW Solar Hybrid System at Abdullah Hospital Skardu.',
    year: '2024',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.equipmentShowroom,
    galleryImages: [
      BRAND_ASSETS.images.equipmentShowroom,
      BRAND_ASSETS.images.engineerInspection,
    ],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'chief-court-cadet-college-skardu',
    title: 'Chief Court & Cadet College Skardu — Solar & Pumping',
    location: 'Skardu, Gilgit-Baltistan',
    sector: 'Commercial',
    status: 'Completed',
    capacityKw: 40,
    storageKwh: 20,
    annualMwh: '65 MWh / yr',
    savingsNote: '20 kW Chief Court Hybrid · 20 kW / 20 HP Cadet College Pumping',
    fullDescription:
      'Dual institutional deployments in Skardu: installation and commissioning of a 20 kW Solar Hybrid System at Chief Court Skardu and a 20 kW / 20 HP Solar Pumping System at Cadet College Skardu.',
    year: '2024',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.skarduVilla,
    galleryImages: [BRAND_ASSETS.images.skarduVilla, BRAND_ASSETS.images.panelDetail],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'islamabad-airport-avarii-fire',
    title: 'New Islamabad Airport Towers & Avari Hotel Fire Alarm',
    location: 'Islamabad & Skardu',
    sector: 'Commercial',
    status: 'Completed',
    capacityKw: 35,
    storageKwh: 20,
    annualMwh: 'Specialized Systems',
    savingsNote: 'RRB & RTC Tower (Isb Airport) · Fire Alarm (Avari Skardu) · Bani Gala 20 kW',
    fullDescription:
      'Specialized engineering works including RRB & RTC Tower installation and commissioning at New International Airport Islamabad, complete fire alarm system at Avari Hotel Skardu, 20 kW Solar Hybrid at Bani Gala Islamabad, and Solar Geyser at PAF Risalpure.',
    year: '2024',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.engineerInspection,
    galleryImages: [
      BRAND_ASSETS.images.engineerInspection,
      BRAND_ASSETS.images.commercialArray,
    ],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'ngo-ifad-community-projects',
    title: 'IFAD, German NGO Hostel & Madina Colony Systems',
    location: 'Gilgit, Khaplu & Madina Colony Skardu',
    sector: 'Residential',
    status: 'Completed',
    capacityKw: 69,
    storageKwh: 34,
    annualMwh: '112 MWh / yr',
    savingsNote: '20 kW Hostel · 14 kW Model School · 10 kW IFAD & FCNA Pumps · 3 kW × 5 Pumps',
    fullDescription:
      'Community and institutional installations including 20 kW Hybrid at Hostel funded by German NGO, 14 kW Hybrid at Model School Madina Colony, 10 kW (10 HP) Solar Pumping at Khaplu & Gilgit funded by IFAD, 10 kW Hybrid Pump at FCNA Gilgit, and 3 kW × 5 Solar Pumping Systems in Madina Colony Skardu.',
    year: '2024',
    completionDate: 'Completed',
    image: BRAND_ASSETS.images.skarduVilla,
    galleryImages: [BRAND_ASSETS.images.skarduVilla, BRAND_ASSETS.images.panelDetail],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
];

export interface ApplianceSpec {
  id: string;
  name: string;
  watts: number;
  defaultQty: number;
  category: 'Essential' | 'Thermal' | 'Motor / Heavy';
}

export const APPLIANCES: ApplianceSpec[] = [
  { id: 'led', name: 'LED Lights (15W)', watts: 15, defaultQty: 12, category: 'Essential' },
  { id: 'fan', name: 'DC / AC Ceiling Fan', watts: 65, defaultQty: 5, category: 'Essential' },
  { id: 'wifi', name: 'Wi-Fi Router & CCTV', watts: 40, defaultQty: 1, category: 'Essential' },
  { id: 'tv', name: 'LED TV & Media', watts: 110, defaultQty: 1, category: 'Essential' },
  { id: 'fridge', name: 'Inverter Refrigerator', watts: 180, defaultQty: 1, category: 'Essential' },
  { id: 'freezer', name: 'Deep Freezer', watts: 260, defaultQty: 0, category: 'Thermal' },
  { id: 'washer', name: 'Washing Machine', watts: 450, defaultQty: 1, category: 'Motor / Heavy' },
  { id: 'pump', name: 'Water Pump (1 HP)', watts: 850, defaultQty: 1, category: 'Motor / Heavy' },
  { id: 'ac', name: 'Inverter AC (1.5 Ton)', watts: 1450, defaultQty: 0, category: 'Thermal' },
  { id: 'heater', name: 'Electric Space Heater / Geyser', watts: 1800, defaultQty: 0, category: 'Thermal' },
];

export const SKARDU_AREAS = [
  'Skardu — Near BMC Hotel / College Road',
  'Islamabad — Naval Anchorage / Diplomatic Enclave',
  'Rawalpindi — Chaklala Garrison / Twin Cities',
  'Gilgit / Bonji / FCNA Region',
  'Khaplu / Shigar / Baltistan',
  'Lahore / Multan / Nationwide Branch',
  'Other Location in Pakistan',
];
