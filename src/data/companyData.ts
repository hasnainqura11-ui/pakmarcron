export const COMPANY_INFO = {
  name: 'Pak Macron Engineering Pvt Ltd',
  shortName: 'Pak Macron',
  city: 'Skardu, Gilgit-Baltistan',
  address: 'College Road, near Mashabrum, Tufail Colony, Skardu 16100',
  whatsappNumber: '+92 342 2900942',
  whatsappHref: 'https://wa.me/923422900942',
  whatsappDigits: '923422900942',
  hours: '9:00 AM – 5:00 PM (Mon – Sat)',
  foundedYear: 2018,
  yearsInBusiness: 8,
  legacySite: 'pakmacron.wordpress.com',
  leadEngineer: {
    name: 'Ikhlaq Hussain',
    role: 'Lead Solar Project Engineer',
    experience: '5 Years Experience',
    bio: 'Specializes in high-altitude photovoltaic sizing, hybrid lithium storage architecture, load balancing, and zero-downtime commercial microgrids across Skardu and Baltistan.',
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
    id: 'residential-solar',
    index: '01',
    title: 'Residential Solar PV Systems',
    segment: 'Residential',
    summary:
      'Complete hybrid and off-grid rooftop systems engineered for Skardu homes, protecting against winter outages and high heating loads.',
    deliverables: [
      'Site shadow & roof structural assessment',
      'N-Type bifacial panels & IP65 hybrid inverters',
      'LiFePO4 heated-grade battery integration',
      'Earthing, lightning arrestor & DC/AC breaker board',
    ],
    typicalCapacity: '3 kW – 15 kW',
    image: BRAND_ASSETS.images.skarduVilla,
  },
  {
    id: 'commercial-solar',
    index: '02',
    title: 'Commercial & Hospitality Microgrids',
    segment: 'Commercial',
    summary:
      'Reliable solar generation for hotels, guest houses, hospitals, schools, and plazas along College Road, Kachura, and Shigar.',
    deliverables: [
      'Three-phase load profiling & peak shaving',
      'Diesel generator auto-sync & fuel savings',
      'Anodized high-wind snow-load mounting structures',
      'Remote cloud telemetry & mobile performance alerts',
    ],
    typicalCapacity: '15 kW – 80 kW',
    image: BRAND_ASSETS.images.commercialArray,
  },
  {
    id: 'industrial-solar',
    index: '03',
    title: 'Industrial & Cold Storage Plants',
    segment: 'Industrial',
    summary:
      'Heavy-duty ground-mounted and warehouse solar PV systems powering cold storages, stone crushers, telecom towers, and agricultural pumps.',
    deliverables: [
      'Ground-mount civil foundations & galvanized steel',
      'High-surge VFD & three-phase motor support',
      'Turnkey project execution & commissioning',
      'Dedicated O&M maintenance contracts',
    ],
    typicalCapacity: '50 kW – 250+ kW',
    image: BRAND_ASSETS.images.industrialMicrogrid,
  },
  {
    id: 'consulting-maintenance',
    index: '04',
    title: 'Technical Consulting, Supply & Maintenance',
    segment: 'Engineering',
    summary:
      'Direct Tier-1 solar equipment supply, fault diagnostics, inverter repair, thermal inspection, and annual preventive servicing.',
    deliverables: [
      'Thermal & IV-curve string diagnostics',
      'Inverter firmware tuning & battery BMS balancing',
      'Wholesale & retail solar components in Skardu',
      'Emergency technician dispatch during office hours',
    ],
    typicalCapacity: 'All System Sizes',
    image: BRAND_ASSETS.images.engineerInspection,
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
    specHighlight: '22.6% Efficiency · Cold-Climate Gain',
    warranty: '12 Yr Product / 30 Yr Output',
    pricePkr: 24500,
    unitLabel: 'per panel',
    description:
      'High-altitude N-type monocrystalline dual-glass panel engineered for snow albedo reflection and low-light winter harvest in Baltistan.',
    image: BRAND_ASSETS.images.panelDetail,
    inStock: true,
  },
  {
    id: 'panel-mono-550',
    name: '550W Half-Cut Monocrystalline PERC',
    category: 'Solar Panels',
    brand: 'Tier-1 Mono',
    specHighlight: '21.3% Efficiency · Heavy Snow Load 5400 Pa',
    warranty: '12 Yr Product / 25 Yr Output',
    pricePkr: 21800,
    unitLabel: 'per panel',
    description:
      'Reinforced anodized frame rated for Skardu winter snow loads and high wind gusts with anti-PID glass coating.',
    image: BRAND_ASSETS.images.commercialArray,
    inStock: true,
  },
  {
    id: 'inv-hybrid-8kw',
    name: '8 kW IP65 Dual-MPPT Hybrid Inverter',
    category: 'Inverters',
    brand: 'Macron Pro Series',
    specHighlight: '48V Battery · Dual AC Out · Generator Port',
    warranty: '5 Yr Replacement & Service',
    pricePkr: 285000,
    unitLabel: 'per unit',
    description:
      'Dust-proof and sub-zero rated IP65 hybrid inverter with intelligent smart-load separation for home heating and heavy appliances.',
    image: BRAND_ASSETS.images.equipmentShowroom,
    inStock: true,
  },
  {
    id: 'inv-hybrid-15kw',
    name: '15 kW Three-Phase Hybrid Inverter',
    category: 'Inverters',
    brand: 'Commercial Grid',
    specHighlight: '380V 3-Phase · 100% Unbalanced Load',
    warranty: '5 Yr Comprehensive',
    pricePkr: 545000,
    unitLabel: 'per unit',
    description:
      'Built for Skardu hotels, clinics, and commercial plazas requiring seamless grid-to-battery failover under 10 milliseconds.',
    image: BRAND_ASSETS.images.equipmentShowroom,
    inStock: true,
  },
  {
    id: 'bat-lifepo4-5kwh',
    name: '5.12 kWh 51.2V 100Ah LiFePO4 Lithium Pack',
    category: 'Batteries',
    brand: 'A-Grade LiFePO4',
    specHighlight: '6,000+ Cycles · Smart BMS · Wall/Rack Mount',
    warranty: '7 Yr / 6,000 Cycles',
    pricePkr: 245000,
    unitLabel: 'per module',
    description:
      'Long-life lithium iron phosphate storage module with CAN/RS485 inverter communication and cold-weather protection.',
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
      'Cost-effective deep-cycle backup battery tailored for 3 kW and 5 kW residential hybrid installations.',
    image: BRAND_ASSETS.images.skarduVilla,
    inStock: true,
  },
  {
    id: 'mount-l2-galv',
    name: 'Hot-Dip Galvanized Elevated L2 Roof Structure',
    category: 'Mounting & Protection',
    brand: 'Pak Macron Fab',
    specHighlight: '14-Gauge GI · 140 km/h Wind Rated',
    warranty: '15 Yr Structural',
    pricePkr: 14500,
    unitLabel: 'per 2-panel bay',
    description:
      'Custom fabricated hot-dip galvanized steel racking with SS304 fasteners, engineered for pitched and flat Skardu roofs.',
    image: BRAND_ASSETS.images.panelDetail,
    inStock: true,
  },
  {
    id: 'prot-dc-ac-box',
    name: 'Pre-Wired DC/AC SPD & Earthing Protection Kit',
    category: 'Mounting & Protection',
    brand: 'Schneider / Chint',
    specHighlight: '1000V DC SPD · Copper Earthing Rod · Breakers',
    warranty: '3 Yr Component',
    pricePkr: 38000,
    unitLabel: 'complete kit',
    description:
      'Complete safety distribution box including Type-II DC surge arrestor, DC isolator, AC breakers, changeover, and copper earthing.',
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
    id: 'tufail-colony-villa',
    title: 'Tufail Colony Smart Solar Residence',
    location: 'Tufail Colony, Skardu',
    sector: 'Residential',
    status: 'Completed',
    capacityKw: 10,
    storageKwh: 15.3,
    annualMwh: '16.4 MWh / yr',
    savingsNote: '92% Grid Bill Reduction across 4 Seasons',
    fullDescription:
      'Turnkey 10 kW N-Type TOPCon bifacial installation mounted on a hot-dip galvanized elevated roof frame in Tufail Colony, paired with 15.3 kWh LiFePO4 lithium storage for seamless winter heating and whole-home backup.',
    year: '2025',
    completionDate: 'November 2025',
    image: BRAND_ASSETS.images.skarduVilla,
    galleryImages: [
      BRAND_ASSETS.images.skarduVilla,
      BRAND_ASSETS.images.panelDetail,
      BRAND_ASSETS.images.equipmentShowroom,
      BRAND_ASSETS.images.engineerInspection,
      BRAND_ASSETS.images.commercialArray,
    ],
    clientReviewAuthor: 'Tariq Mehmood (Homeowner)',
    clientReviewQuote:
      'Clean galvanized mounting, neat DC/AC breaker box, and genuine 585W panels. Even in winter sun, our home stays comfortably powered.',
    clientReviewRating: 5,
  },
  {
    id: 'mashabrum-lodge',
    title: 'Mashabrum Road Boutique Lodge',
    location: 'College Road, Skardu',
    sector: 'Commercial',
    status: 'Completed',
    capacityKw: 35,
    storageKwh: 40.9,
    annualMwh: '58.2 MWh / yr',
    savingsNote: 'Eliminated 18,000L Annual Diesel Usage',
    fullDescription:
      'Three-phase commercial microgrid powering 28 guest suites, kitchen boilers, and reception lighting along College Road with automated generator failover and remote mobile telemetry.',
    year: '2024',
    completionDate: 'June 2024',
    image: BRAND_ASSETS.images.commercialArray,
    galleryImages: [
      BRAND_ASSETS.images.commercialArray,
      BRAND_ASSETS.images.equipmentShowroom,
      BRAND_ASSETS.images.panelDetail,
      BRAND_ASSETS.images.engineerInspection,
    ],
    clientReviewAuthor: 'Haji Akbar Khan (Proprietor)',
    clientReviewQuote:
      'Pak Macron installed our 35 kW lodge solar system cleanly before tourist season. Our diesel generator runtime dropped almost to zero.',
    clientReviewRating: 5,
  },
  {
    id: 'kachura-cold-storage',
    title: 'Kachura Valley Fruit Cold Storage',
    location: 'Lower Kachura, Skardu',
    sector: 'Industrial',
    status: 'Completed',
    capacityKw: 65,
    storageKwh: 60.0,
    annualMwh: '109.5 MWh / yr',
    savingsNote: '24/7 Chiller Uptime · 2.9 Yr Payback',
    fullDescription:
      'Heavy-duty industrial ground & warehouse array built for apricot and apple cold-chain storage with high-surge VFD motor startup support and copper earthing grid.',
    year: '2025',
    completionDate: 'September 2025',
    image: BRAND_ASSETS.images.industrialMicrogrid,
    galleryImages: [
      BRAND_ASSETS.images.industrialMicrogrid,
      BRAND_ASSETS.images.commercialArray,
      BRAND_ASSETS.images.panelDetail,
    ],
    clientReviewAuthor: 'Ghulam Abbas (Cold Chain Director)',
    clientReviewQuote:
      'Running fruit cold storage on solar seemed complex until Pak Macron executed the 65 kW microgrid on schedule with full testing.',
    clientReviewRating: 5,
  },
  {
    id: 'shigar-clinic',
    title: 'Shigar Valley Diagnostic Center',
    location: 'Shigar, Baltistan',
    sector: 'Commercial',
    status: 'Completed',
    capacityKw: 20,
    storageKwh: 30.7,
    annualMwh: '33.1 MWh / yr',
    savingsNote: 'Zero-Millisecond Lab Equipment Backup',
    fullDescription:
      'Hospital-grade hybrid backup array keeping laboratory analyzers, ultrasound imaging, and vaccine refrigeration online continuously during Shigar grid outages.',
    year: '2024',
    completionDate: 'August 2024',
    image: BRAND_ASSETS.images.equipmentShowroom,
    galleryImages: [
      BRAND_ASSETS.images.equipmentShowroom,
      BRAND_ASSETS.images.engineerInspection,
      BRAND_ASSETS.images.skarduVilla,
    ],
    clientReviewAuthor: 'Dr. Fatima Batool',
    clientReviewQuote:
      'Our diagnostic clinic needed zero-millisecond power backup for lab machines. Engineer Ikhlaq Hussain sized the LiFePO4 bank accurately.',
    clientReviewRating: 5,
  },
  {
    id: 'hussainabad-irrigation',
    title: 'Hussainabad High-Lift Solar Pump',
    location: 'Hussainabad, Skardu',
    sector: 'Industrial',
    status: 'Completed',
    capacityKw: 18,
    storageKwh: 0,
    annualMwh: '29.8 MWh / yr',
    savingsNote: '180,000 Liters Daily Terrace Irrigation',
    fullDescription:
      'Direct-drive VFD agricultural pumping station engineered for steep hillside water lift with automated dry-run protection and wind-braced ground foundations.',
    year: '2023',
    completionDate: 'May 2023',
    image: BRAND_ASSETS.images.panelDetail,
    galleryImages: [BRAND_ASSETS.images.panelDetail, BRAND_ASSETS.images.industrialMicrogrid],
    clientReviewAuthor: '',
    clientReviewQuote: '',
    clientReviewRating: 0,
  },
  {
    id: 'satellite-town-home',
    title: 'Satellite Town Hybrid Estate',
    location: 'Satellite Town, Skardu',
    sector: 'Residential',
    status: 'In Progress',
    capacityKw: 8,
    storageKwh: 10.2,
    annualMwh: '13.2 MWh / yr',
    savingsNote: 'Silent Winter Heating & Backup Autonomy',
    fullDescription:
      'Dual-MPPT 8 kW IP65 residential hybrid system with L2 galvanized snow-load racking and dual 5.12 kWh lithium battery rack currently in final commissioning.',
    year: '2026',
    completionDate: 'December 2026',
    image: BRAND_ASSETS.images.engineerInspection,
    galleryImages: [
      BRAND_ASSETS.images.engineerInspection,
      BRAND_ASSETS.images.skarduVilla,
      BRAND_ASSETS.images.equipmentShowroom,
    ],
    clientReviewAuthor: 'Zainab Bano',
    clientReviewQuote:
      'Fast local maintenance support and honest pricing. Having a responsive Skardu engineering team on College Road makes all the difference.',
    clientReviewRating: 5,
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
  'Tufail Colony / College Road',
  'Hussainabad',
  'Satellite Town',
  'Yadgar Chowk / Main Bazaar',
  'Aliabad / Alamdar Road',
  'Kachura (Upper / Lower)',
  'Shigar Valley',
  'Khaplu / Ghanche',
  'Other Gilgit-Baltistan Location',
];
