import { BRAND_ASSETS, COMPANY_INFO, SERVICES, type ServiceItem } from './companyData';

export interface HeroOrbitItem {
  id: string;
  label: string;
  caption: string;
  image: string;
}

export interface PackageCardItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  to: string;
}

export interface StaggeredFacilityItem {
  id: string;
  title: string;
  image: string;
  heightClass: string;
  to: string;
}

export interface GoogleReviewRecord {
  id: string;
  name: string;
  location: string;
  rating: number;
  quote: string;
  dateLabel: string;
  reviewUrl: string;
  visible: boolean;
}

export interface ServiceStageItem {
  step: string;
  title: string;
  detail: string;
}

export interface CalculatorNoteItem {
  id: string;
  title: string;
  detail: string;
}

export interface PageExtrasConfig {
  profileSyncedPdf?: boolean;
  deletedStarterIds?: string[];
  islamabadAddress: string;
  skarduAddress: string;
  totalPortfolioLabel: string;
  navHomeLabel: string;
  navServicesLabel: string;
  navEquipmentLabel: string;
  navCalculatorsLabel: string;
  navAboutLabel?: string;
  navProjectsLabel: string;
  homeBookingKicker: string;
  homeBookingHeading: string;
  projectsReelCaption: string;
  servicesPageKicker: string;
  servicesWorkflowHeading: string;
  servicesStages: ServiceStageItem[];
  equipmentPageKicker: string;
  calculatorsPageKicker: string;
  calculatorNotes: CalculatorNoteItem[];
  projectsPageKicker: string;
  bookingPageKicker: string;
  bookingPageTitle: string;
  bookingPageSubtext: string;
  bookingPagePhoto: string;
  quickPopupEnabled: boolean;
  quickPopupDelaySec: number;
  quickPopupHeading: string;
  quickPopupSubtext: string;
  quickPopupButtonLabel: string;
  // AI Agent ("Talk to our Agent" backed by Gemini)
  agentEnabled: boolean;
  agentButtonLabel: string;
  agentName: string;
  agentSubtitle: string;
  agentGreeting: string;
  agentTrainingPrompt: string;
}

export interface SiteContentConfig {
  id: string;
  // Business & Contact
  companyName: string;
  shortName: string;
  address: string;
  hours: string;
  whatsappNumber: string;
  whatsappDigits: string;
  googleMapsUrl: string;
  googleMapsRating: string;
  googleMapsReviewCount: string;
  leadEngineerName: string;
  leadEngineerRole: string;
  leadEngineerExperience: string;
  leadEngineerBio: string;
  // Header & Footer
  bookingButtonLabel: string;
  footerDescription: string;
  footerCopyright: string;
  footerSubtext: string;
  // Hero Section
  heroHeadlineLine1: string;
  heroHeadlineLine2: string;
  heroHeadlineLine3: string;
  heroSubtext: string;
  heroBgImage: string;
  heroOrbits: HeroOrbitItem[];
  // Section 2: Packages & Calendar
  packagesHeading: string;
  packagesSubtext: string;
  packagesCtaLabel: string;
  calendarHeading: string;
  packages: PackageCardItem[];
  // Section 3: Staggered Solar Systems
  facilitiesLeadText: string;
  facilitiesHeading: string;
  facilitiesCtaLabel: string;
  facilities: StaggeredFacilityItem[];
  // Section 4: Terrain & Climate Mosaic
  terrainHeading: string;
  terrainDescription: string;
  terrainCtaLabel: string;
  terrainImageLeft: string;
  terrainImageTopCenter: string;
  terrainImageBottomCenter: string;
  terrainImageRight: string;
  // Section 5: 3D & Calculator Lab
  labKicker: string;
  labHeading: string;
  labSubtext: string;
  // Section 6: Client & Institutional Highlights
  reviewsHeading: string;
  reviewsSubtext: string;
  // Subpage Headers & Services
  servicesPageTitle: string;
  servicesPageSubtext: string;
  services: ServiceItem[];
  equipmentPageTitle: string;
  equipmentPageSubtext: string;
  calculatorsPageTitle: string;
  calculatorsPageSubtext: string;
  projectsPageTitle: string;
  projectsPageSubtext: string;
  // Full per-page, quick contact popup & AI agent training config
  pageExtras: PageExtrasConfig;
  // Admin Login Credentials
  demoAdminEmail: string;
  demoAdminPassword: string;
}

export const PAK_MACRON_MAPS_URL =
  'https://www.google.com/maps/place/Pak+Macron+Engineering+Services+Skardu,+Gilgit+Baltistan/data=!4m2!3m1!1s0x0:0xc6c235bb49ddc49b?sa=X&ved=1t:2428&ictx=111';

export const DEFAULT_AGENT_TRAINING_PROMPT = `Official Business Profile — Pak Macron Engineering Services Pvt. Ltd.:
- Overview: Leading provider of solar energy and electrical engineering solutions in Pakistan with 8+ years of industry experience and more than 3.5 Megawatts (3.5+ MW) of completed installations nationwide.
- Core Expertise:
  1. Solar Power Solutions (On-grid, Off-grid, and Hybrid)
  2. Solar Pumping Systems & Solar Geysers
  3. Electrical System Maintenance & Engineering (including term contracts & fire alarm systems)
  4. Project Design, Implementation, and After-Sales Support
- Offices & Contact:
  - Islamabad Office: Plaza Road E, Naval Anchorage, Islamabad
  - Skardu Office: Near BMC Hotel, College Road, Skardu
  - Official Contact / WhatsApp: 03422900942 (+92 342 2900942)
  - Hours: 9:00 AM – 5:00 PM (Mon – Sat)
- Key Clients & Completed Projects (3.5+ MW Total):
  - Embassy of Korea, Diplomatic Enclave Islamabad: 250 kW Solar On-Grid System
  - PAF Base Qadri Skardu: 331 kW + 180 kW Solar Hybrid Systems
  - Joint Staff (JS) Headquarters, Chaklala Garrison Rawalpindi: 170 kW + 100 kW Solar Hybrid Systems + Term Electrical Maintenance Contract
  - HBL Microfinance Bank: 12 kW Solar Hybrid across 200+ branches nationwide, 40 kW at Daroghywal Lahore & Multan branches, 20 kW On-Grid across 10 branches
  - HBL Foundation, Defence Head Office Islamabad, Uswa Education System
  - New International Airport Islamabad: RRB & RTC Tower installation & commissioning
  - 323 Brigade Siachen Khaplu: 55 kW (50 HP) Solar Pumping System
  - NLI Centre Bonji: Maintenance of 100 kW Solar Hybrid System
  - APS Gilgit: 50 kW Solar Hybrid System
  - RHQ Hospital Skardu (30 kW Hybrid), Chief Court Skardu (20 kW Hybrid), Cadet College Skardu (20 kW / 20 HP Pump), Abdullah Hospital Skardu (12 kW Hybrid)
  - Avari Hotel Skardu: Complete Fire Alarm System installation & commissioning
  - PAF Risalpure (Solar Geyser), FCNA Gilgit (10 kW Pump), IFAD Khaplu & Gilgit (10 kW / 10 HP Pump), Hostel funded by German NGO (20 kW), Bani Gala Islamabad (20 kW), Model School Madina Colony (14 kW), Madina Colony Skardu (3 kW × 5 Solar Pumping).
- Guidelines for Answering:
  - Only answer questions about Pak Macron Engineering Services Pvt. Ltd., solar & electrical engineering, our services, projects, calculators/sizing, equipment, offices, and booking/WhatsApp contact.
  - Default Language: Reply in clear, polite English by default. If a visitor writes in Urdu or Roman Urdu, match their language naturally.
  - If someone asks for a custom quotation or roof inspection, encourage them to book a site survey on the website or reach our team at 03422900942 (+92 342 2900942).`;

export const DEFAULT_GOOGLE_REVIEWS: GoogleReviewRecord[] = [
  {
    id: 'client-hbl-microfinance',
    name: 'HBL Microfinance Bank',
    location: '200+ Branches Nationwide',
    rating: 5,
    quote:
      'Multi-branch solarization across 200+ banking branches (12 kW hybrid, 40 kW Lahore & Multan, 20 kW on-grid) delivering uninterrupted banking operations and significant energy savings.',
    dateLabel: 'Key Institutional Client',
    reviewUrl: PAK_MACRON_MAPS_URL,
    visible: true,
  },
  {
    id: 'client-js-headquarters',
    name: 'Joint Staff Headquarters',
    location: 'Chaklala Garrison, Rawalpindi',
    rating: 5,
    quote:
      'Delivered 170 kW & 100 kW Solar Hybrid installations alongside term electrical maintenance solutions for one of the most critical institutional facilities in the country.',
    dateLabel: 'Key Institutional Client',
    reviewUrl: PAK_MACRON_MAPS_URL,
    visible: true,
  },
  {
    id: 'client-paf-base-qadri',
    name: 'PAF Base Qadri',
    location: 'Skardu, Gilgit-Baltistan',
    rating: 5,
    quote:
      'Engineered, installed, and commissioned 331 kW and 180 kW Solar Hybrid Systems built for high-altitude reliability and continuous operational readiness.',
    dateLabel: '3.5+ MW Proven Delivery',
    reviewUrl: PAK_MACRON_MAPS_URL,
    visible: true,
  },
  {
    id: 'client-embassy-korea',
    name: 'Embassy of Korea',
    location: 'Diplomatic Enclave, Islamabad',
    rating: 5,
    quote:
      'Designing, installation, and commissioning of a 250 kW Commercial Solar On-Grid System in Islamabad, alongside RRB & RTC Tower execution at New Islamabad Airport.',
    dateLabel: 'Islamabad Portfolio',
    reviewUrl: PAK_MACRON_MAPS_URL,
    visible: true,
  },
  {
    id: 'client-healthcare-education',
    name: 'Uswa, RHQ Hospital & Avari',
    location: 'Islamabad, Skardu & Gilgit',
    rating: 5,
    quote:
      'Trusted by Defence Head Office Islamabad, HBL Foundation, Uswa Education System, RHQ Hospital Skardu (30 kW), APS Gilgit (50 kW), and Avari Hotel Skardu.',
    dateLabel: 'Commercial & Institutional',
    reviewUrl: PAK_MACRON_MAPS_URL,
    visible: true,
  },
];

export const DEFAULT_PAGE_EXTRAS: PageExtrasConfig = {
  profileSyncedPdf: true,
  islamabadAddress: COMPANY_INFO.islamabadAddress,
  skarduAddress: COMPANY_INFO.skarduAddress,
  totalPortfolioLabel: COMPANY_INFO.totalCapacityCompleted,
  navHomeLabel: 'Home',
  navServicesLabel: 'Services',
  navEquipmentLabel: 'Equipment',
  navCalculatorsLabel: 'Calculators',
  navAboutLabel: 'About Us',
  navProjectsLabel: 'Projects',
  homeBookingKicker: 'Islamabad & Skardu Offices',
  homeBookingHeading: 'Schedule a Solar or Electrical Engineering Consultation',
  projectsReelCaption:
    '3.5+ Megawatts Completed Nationwide — Click any slide to inspect specifications & photos',
  servicesPageKicker: '8+ Years Experience · 3.5+ Megawatts Completed',
  servicesWorkflowHeading: 'How Pak Macron Executes Every Project',
  servicesStages: [
    {
      step: '01',
      title: 'Site Survey & Load Assessment',
      detail:
        'Detailed technical site inspection across Islamabad, Skardu, Gilgit-Baltistan, and nationwide branches to verify roof/ground structure and energy demand.',
    },
    {
      step: '02',
      title: 'Engineering Design & BoQ',
      detail:
        'Complete electrical and PV engineering for On-grid, Off-grid, Hybrid, Solar Pumping, or Maintenance contracts with transparent specifications.',
    },
    {
      step: '03',
      title: 'Installation & Commissioning',
      detail:
        'Execution by our dedicated team of engineers and technicians—overcoming geographic and logistical challenges across Pakistan.',
    },
    {
      step: '04',
      title: 'After-Sales & Term Maintenance',
      detail:
        'Responsive after-sales support, preventive system diagnostics, and long-term electrical O&M contracts.',
    },
  ],
  equipmentPageKicker: 'Solar & Electrical Components',
  calculatorsPageKicker: 'Interactive Solar Engineering & Sizing Lab',
  calculatorNotes: [
    {
      id: 'note-1',
      title: 'Megawatt-Scale Engineering',
      detail:
        'Backed by over 8 years of field experience and 3.5+ MW completed across embassies, defense bases, banks, and hospitals.',
    },
    {
      id: 'note-2',
      title: 'On-Grid, Off-Grid & Hybrid',
      detail:
        'Sized accurately for zero load-shedding—whether grid-tied commercial net-metering in Islamabad or hybrid storage in Skardu and Gilgit.',
    },
    {
      id: 'note-3',
      title: 'Dedicated After-Sales Support',
      detail:
        'Supported directly by our Islamabad (Naval Anchorage) and Skardu (College Road) engineering offices.',
    },
  ],
  projectsPageKicker: '3.5+ Megawatts Completed Nationwide',
  bookingPageKicker: 'Solar Installations, Maintenance & Consultations',
  bookingPageTitle: 'Book a Solar or Electrical Consultation',
  bookingPageSubtext:
    'Connect with Pak Macron Engineering Services Pvt. Ltd. from our Islamabad (Naval Anchorage) or Skardu (College Road) offices for site surveys and project quotes.',
  bookingPagePhoto: BRAND_ASSETS.images.commercialArray,
  quickPopupEnabled: true,
  quickPopupDelaySec: 2,
  quickPopupHeading: 'Have a question?',
  quickPopupSubtext:
    'Contact us today to see how we can help you find the right solar solution for your property.',
  quickPopupButtonLabel: 'Get in touch',
  agentEnabled: true,
  agentButtonLabel: 'Talk to our Agent',
  agentName: 'Pak Macron Agent',
  agentSubtitle: 'Official Solar & Engineering Support',
  agentGreeting:
    'Assalam-o-Alaikum! Welcome to Pak Macron Engineering Services Pvt. Ltd. Ask me anything about our solar solutions, 3.5+ MW completed projects, or Islamabad & Skardu offices.',
  agentTrainingPrompt: DEFAULT_AGENT_TRAINING_PROMPT,
};

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  id: 'main',
  companyName: COMPANY_INFO.name,
  shortName: COMPANY_INFO.shortName,
  address: COMPANY_INFO.address,
  hours: COMPANY_INFO.hours,
  whatsappNumber: COMPANY_INFO.whatsappNumber,
  whatsappDigits: COMPANY_INFO.whatsappDigits,
  googleMapsUrl: PAK_MACRON_MAPS_URL,
  googleMapsRating: '5.0',
  googleMapsReviewCount: '8+ Years · 3.5+ MW Delivered',
  leadEngineerName: COMPANY_INFO.leadEngineer.name,
  leadEngineerRole: COMPANY_INFO.leadEngineer.role,
  leadEngineerExperience: COMPANY_INFO.leadEngineer.experience,
  leadEngineerBio: COMPANY_INFO.leadEngineer.bio,
  bookingButtonLabel: 'Booking',
  footerDescription:
    'Pak Macron Engineering Services Pvt. Ltd. is a leading provider of solar energy and electrical engineering solutions in Pakistan with 8+ years of experience and over 3.5 Megawatts completed nationwide.',
  footerCopyright: `Copyright © ${COMPANY_INFO.name} ${new Date().getFullYear()}`,
  footerSubtext: 'Islamabad (Naval Anchorage) · Skardu (College Road) · Contact: 03422900942',
  heroHeadlineLine1: 'Megawatt-Scale',
  heroHeadlineLine2: 'Solar Engineering',
  heroHeadlineLine3: 'Nationwide!',
  heroSubtext:
    'Over 8 Years of Experience & 3.5+ MW Completed — Designing, Installing & Maintaining On-Grid, Off-Grid & Hybrid Solar Systems Across Pakistan.',
  heroBgImage: BRAND_ASSETS.images.commercialArray,
  heroOrbits: [
    {
      id: 'on-grid',
      label: 'On-Grid',
      caption: 'Commercial & Diplomatic Systems (up to 250+ kW)',
      image: BRAND_ASSETS.images.panelDetail,
    },
    {
      id: 'hybrid',
      label: 'Hybrid PV',
      caption: 'Defense, Hospital & Banking Microgrids',
      image: BRAND_ASSETS.images.skarduVilla,
    },
    {
      id: 'maintenance',
      label: 'O&M Care',
      caption: 'Electrical Maintenance & After-Sales Support',
      image: BRAND_ASSETS.images.engineerInspection,
    },
  ],
  packagesHeading: 'Proven Solar Solutions for Every Sector!',
  packagesSubtext:
    'Serving commercial, institutional, banking, defense, and residential clients across Pakistan from our Islamabad and Skardu offices.',
  packagesCtaLabel: 'Booking',
  calendarHeading: 'Check Consultation Availability On This Calendar',
  packages: [
    {
      id: 'pkg-hybrid',
      title: 'Hybrid Solar PV',
      subtitle: '12 kW – 331 kW uninterrupted backup',
      image: BRAND_ASSETS.images.skarduVilla,
      to: '/projects',
    },
    {
      id: 'pkg-ongrid',
      title: 'Commercial On-Grid',
      subtitle: '20 kW – 250+ kW net-metering',
      image: BRAND_ASSETS.images.commercialArray,
      to: '/projects',
    },
    {
      id: 'pkg-pumping',
      title: 'Solar Pumping Systems',
      subtitle: '3 kW – 55 kW (50 HP) pumping',
      image: BRAND_ASSETS.images.industrialMicrogrid,
      to: '/services',
    },
    {
      id: 'pkg-maintenance',
      title: 'Electrical O&M',
      subtitle: 'Term contracts, towers & fire alarms',
      image: BRAND_ASSETS.images.engineerInspection,
      to: '/services',
    },
    {
      id: 'pkg-supply',
      title: 'Tier-1 Equipment',
      subtitle: 'Panels, inverters & lithium storage',
      image: BRAND_ASSETS.images.equipmentShowroom,
      to: '/equipment',
    },
    {
      id: 'pkg-sizing',
      title: 'Solar Sizing Lab',
      subtitle: 'Interactive load & autonomy tools',
      image: BRAND_ASSETS.images.panelDetail,
      to: '/calculators',
    },
  ],
  facilitiesLeadText:
    'Overcoming geographic and logistical challenges to deliver sustainable energy solutions to commercial, institutional, and residential clients across Pakistan.',
  facilitiesHeading: 'Core Expertise & Nationwide Capabilities',
  facilitiesCtaLabel: 'See All',
  facilities: [
    {
      id: 'fac-ongrid',
      title: 'On-Grid Solar',
      image: BRAND_ASSETS.images.commercialArray,
      heightClass: 'lg:h-[250px]',
      to: '/projects',
    },
    {
      id: 'fac-hybrid',
      title: 'Hybrid Systems',
      image: BRAND_ASSETS.images.equipmentShowroom,
      heightClass: 'lg:h-[295px]',
      to: '/services',
    },
    {
      id: 'fac-megawatt',
      title: '3.5+ MW Delivered',
      image: BRAND_ASSETS.images.industrialMicrogrid,
      heightClass: 'lg:h-[355px]',
      to: '/projects',
    },
    {
      id: 'fac-pumping',
      title: 'Solar Pumping',
      image: BRAND_ASSETS.images.panelDetail,
      heightClass: 'lg:h-[295px]',
      to: '/services',
    },
    {
      id: 'fac-maint',
      title: 'Electrical O&M',
      image: BRAND_ASSETS.images.engineerInspection,
      heightClass: 'lg:h-[250px]',
      to: '/services',
    },
  ],
  terrainHeading: 'Nationwide Execution',
  terrainDescription:
    'Backed by 8+ years of industry experience and offices in Naval Anchorage Islamabad and College Road Skardu.',
  terrainCtaLabel: 'More Info',
  terrainImageLeft: BRAND_ASSETS.images.commercialArray,
  terrainImageTopCenter: BRAND_ASSETS.images.panelDetail,
  terrainImageBottomCenter: BRAND_ASSETS.images.engineerInspection,
  terrainImageRight: BRAND_ASSETS.images.industrialMicrogrid,
  labKicker: 'Interactive 3D System Visualizer',
  labHeading: 'Inspect Solar Array & Storage Architecture',
  labSubtext:
    'Explore solar tilt angles, hybrid battery banks, and calculate optimal capacities for commercial or residential sites.',
  reviewsHeading: 'Key Projects & Trusted Institutional Clients',
  reviewsSubtext:
    'Over 3.5 Megawatts completed across HBL Microfinance Bank (200+ branches), Joint Staff HQ, PAF Base Qadri, Embassy of Korea, and healthcare & education leaders.',
  servicesPageTitle: 'Solar Power, Electrical Maintenance & Turnkey Engineering',
  servicesPageSubtext:
    'With 8+ years of experience and over 3.5 MW installed across Pakistan, Pak Macron Engineering Services Pvt. Ltd. handles projects of every scale with precision and responsive after-sales support.',
  services: SERVICES,
  equipmentPageTitle: 'Solar Panels, Inverters, Storage & Protection Equipment',
  equipmentPageSubtext:
    'Browse Tier-1 photovoltaic modules, hybrid/on-grid inverters, lithium storage, and protection hardware—request an engineering quote or coordinate directly via WhatsApp.',
  calculatorsPageTitle: 'Load Sizing, Bill Offset & Battery Autonomy Calculators',
  calculatorsPageSubtext:
    'Estimate solar array size, panel count, and storage backup requirements with tactile acoustic feedback before requesting an official site survey.',
  projectsPageTitle: '3.5+ Megawatts Completed Across Pakistan',
  projectsPageSubtext:
    'From 331 kW & 180 kW hybrid systems at PAF Base Qadri Skardu and 250 kW on-grid at the Embassy of Korea Islamabad to 200+ HBL Microfinance Bank branches nationwide.',
  pageExtras: DEFAULT_PAGE_EXTRAS,
  demoAdminEmail: 'admin@pakmacron.pk',
  demoAdminPassword: 'PakMacron@2026',
};
