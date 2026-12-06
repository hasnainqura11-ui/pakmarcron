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
  navHomeLabel: string;
  navServicesLabel: string;
  navEquipmentLabel: string;
  navCalculatorsLabel: string;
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
  // Section 6: Google Maps Client Reviews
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
  // Full per-page & quick entry popup config
  pageExtras: PageExtrasConfig;
  // Demo Admin Credentials (preview login until final password system)
  demoAdminEmail: string;
  demoAdminPassword: string;
}

export const PAK_MACRON_MAPS_URL =
  'https://www.google.com/maps/place/Pak+Macron+Engineering+Services+Skardu,+Gilgit+Baltistan/data=!4m2!3m1!1s0x0:0xc6c235bb49ddc49b?sa=X&ved=1t:2428&ictx=111';

export const DEFAULT_GOOGLE_REVIEWS: GoogleReviewRecord[] = [
  {
    id: 'rev-akbar-khan',
    name: 'Haji Akbar Khan',
    location: 'College Road, Skardu',
    rating: 5,
    quote:
      'Pak Macron installed our 35 kW lodge solar system cleanly before tourist season. Our diesel generator runtime dropped almost to zero.',
    dateLabel: 'Verified Google Maps Review',
    reviewUrl: PAK_MACRON_MAPS_URL,
    visible: true,
  },
  {
    id: 'rev-fatima-batool',
    name: 'Dr. Fatima Batool',
    location: 'Shigar, Baltistan',
    rating: 5,
    quote:
      'Our diagnostic clinic needed zero-millisecond power backup for lab machines. Engineer Ikhlaq Hussain sized the LiFePO4 bank accurately.',
    dateLabel: 'Verified Google Maps Review',
    reviewUrl: PAK_MACRON_MAPS_URL,
    visible: true,
  },
  {
    id: 'rev-tariq-mehmood',
    name: 'Tariq Mehmood',
    location: 'Tufail Colony, Skardu',
    rating: 5,
    quote:
      'Clean galvanized mounting, neat DC/AC breaker box, and genuine 585W panels. Even in winter sun, our home stays comfortably powered.',
    dateLabel: 'Verified Google Maps Review',
    reviewUrl: PAK_MACRON_MAPS_URL,
    visible: true,
  },
  {
    id: 'rev-ghulam-abbas',
    name: 'Ghulam Abbas',
    location: 'Lower Kachura, Skardu',
    rating: 5,
    quote:
      'Running fruit cold storage on solar seemed complex until Pak Macron executed the 65 kW microgrid on schedule with full testing.',
    dateLabel: 'Verified Google Maps Review',
    reviewUrl: PAK_MACRON_MAPS_URL,
    visible: true,
  },
  {
    id: 'rev-zainab-bano',
    name: 'Zainab Bano',
    location: 'Satellite Town, Skardu',
    rating: 5,
    quote:
      'Fast local maintenance support and honest pricing. Having a responsive Skardu engineering team on College Road makes all the difference.',
    dateLabel: 'Verified Google Maps Review',
    reviewUrl: PAK_MACRON_MAPS_URL,
    visible: true,
  },
];

export const DEFAULT_PAGE_EXTRAS: PageExtrasConfig = {
  navHomeLabel: 'Home',
  navServicesLabel: 'Services',
  navEquipmentLabel: 'Equipment',
  navCalculatorsLabel: 'Calculators',
  navProjectsLabel: 'Projects',
  homeBookingKicker: 'Visit or Schedule Our Team',
  homeBookingHeading: 'Book a Site Survey with Engineer Ikhlaq Hussain',
  projectsReelCaption: 'Completed Baltistan Systems — Click any slide to inspect photos & specifications',
  servicesPageKicker: 'Solar PV & Technical Services · Since 2018',
  servicesWorkflowHeading: 'How Pak Macron Delivers Every Installation',
  servicesStages: [
    {
      step: '01',
      title: 'Site Survey & Shade Audit',
      detail:
        'On-site roof measurement, structural check, sun-path shading analysis, and load meter inspection across Skardu & Baltistan.',
    },
    {
      step: '02',
      title: 'PV Sizing & Engineering BoQ',
      detail:
        'Complete electrical schematic, MPPT string voltage calculation, battery autonomy sizing, and transparent component quotation.',
    },
    {
      step: '03',
      title: 'Galvanized Mounting & Installation',
      detail:
        'High-wind 14-gauge hot-dip galvanized racking, UV-rated 6mm DC cabling, SPD surge protection, and copper earthing.',
    },
    {
      step: '04',
      title: 'Commissioning & Ongoing Maintenance',
      detail:
        'Full load transfer testing, inverter monitoring handover, and scheduled thermal/IV-curve preventive maintenance.',
    },
  ],
  equipmentPageKicker: 'Skardu Wholesale & Retail Stock',
  calculatorsPageKicker: 'Sound-Enabled Interactive Solar Engineering Lab',
  calculatorNotes: [
    {
      id: 'note-1',
      title: '2,228m Elevation UV Advantage',
      detail:
        'Skardu’s thinner mountain atmosphere delivers stronger direct normal irradiance than lowland cities, yielding up to 5.8 peak sun hours on clear summer days.',
    },
    {
      id: 'note-2',
      title: 'Cool Ambient Cell Efficiency',
      detail:
        'Solar panels lose voltage at 45°C+ plains temperatures. Baltistan’s crisp air keeps silicon cell temperatures lower, preserving peak wattage output and snow albedo boost.',
    },
    {
      id: 'note-3',
      title: 'Winter Heating Load Margin',
      detail:
        'Switch the calculator to Winter (4.2h Sun) mode before ordering if you plan to run electric blowers, geysers, or heat pumps during December–February.',
    },
  ],
  projectsPageKicker: 'Skardu & Gilgit-Baltistan Portfolio',
  bookingPageKicker: 'Site Survey, Maintenance & Equipment Orders',
  bookingPageTitle: 'Book Your Skardu Solar Engineering Appointment',
  bookingPageSubtext:
    'Schedule an on-roof technical inspection with Engineer Ikhlaq Hussain or finalize your equipment pickup from our College Road office.',
  bookingPagePhoto: BRAND_ASSETS.images.skarduVilla,
  quickPopupEnabled: true,
  quickPopupDelaySec: 2,
  quickPopupHeading: 'Get Your Free Skardu Solar Estimate in 2 Seconds',
  quickPopupSubtext:
    'Drop your name and email for instant priority callback & winter-ready solar pricing from Engineer Ikhlaq Hussain.',
  quickPopupButtonLabel: 'Send Quick Request',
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
  googleMapsReviewCount: 'Google Maps Verified',
  leadEngineerName: COMPANY_INFO.leadEngineer.name,
  leadEngineerRole: COMPANY_INFO.leadEngineer.role,
  leadEngineerExperience: COMPANY_INFO.leadEngineer.experience,
  leadEngineerBio: COMPANY_INFO.leadEngineer.bio,
  bookingButtonLabel: 'Booking',
  footerDescription:
    'Pak Macron Engineering Pvt Ltd is Skardu’s trusted solar energy and engineering firm since 2018, delivering residential, commercial, and industrial PV systems across Gilgit-Baltistan.',
  footerCopyright: `Copyright © ${COMPANY_INFO.name} ${new Date().getFullYear()}`,
  footerSubtext: 'Clean Mountain Solar Power for Gilgit-Baltistan.',
  heroHeadlineLine1: 'Power Your',
  heroHeadlineLine2: 'Skardu Property',
  heroHeadlineLine3: 'Today!',
  heroSubtext:
    'Ready for Zero Load-Shedding? Schedule Your Skardu Site Survey and Switch to Clean Baltistan Solar Power.',
  heroBgImage: BRAND_ASSETS.images.skarduVilla,
  heroOrbits: [
    {
      id: 'high-yield',
      label: 'High-Yield',
      caption: 'N-Type TOPCon Bifacial Modules',
      image: BRAND_ASSETS.images.panelDetail,
    },
    {
      id: 'all-season',
      label: 'All-Season',
      caption: '5400 Pa Snow-Load Mounting',
      image: BRAND_ASSETS.images.commercialArray,
    },
    {
      id: 'zero-outage',
      label: 'Zero-Outage',
      caption: 'IP65 Hybrid & LiFePO4 Backup',
      image: BRAND_ASSETS.images.equipmentShowroom,
    },
  ],
  packagesHeading: 'Choose the Best Solar System for Your Property!',
  packagesSubtext:
    'Engineered for residential homes, hotels, and cold storages in Skardu since 2018 with Tier-1 panels and warranty-backed inverters.',
  packagesCtaLabel: 'Booking',
  calendarHeading: 'Check Solar Survey Availability On This Calendar',
  packages: [
    {
      id: 'pkg-5kw',
      title: '5 kW Home Hybrid',
      subtitle: 'Ideal for 4–6 room residences',
      image: BRAND_ASSETS.images.skarduVilla,
      to: '/services',
    },
    {
      id: 'pkg-10kw',
      title: '10 kW Villa Pro',
      subtitle: 'Full heating & kitchen autonomy',
      image: BRAND_ASSETS.images.equipmentShowroom,
      to: '/calculators',
    },
    {
      id: 'pkg-35kw',
      title: '35 kW Commercial',
      subtitle: 'Hotels, plazas & clinics',
      image: BRAND_ASSETS.images.commercialArray,
      to: '/projects',
    },
    {
      id: 'pkg-65kw',
      title: '65 kW Industrial',
      subtitle: 'Cold storage & crushers',
      image: BRAND_ASSETS.images.industrialMicrogrid,
      to: '/projects',
    },
    {
      id: 'pkg-supply',
      title: 'Tier-1 Equipment',
      subtitle: 'Panels, inverters & batteries',
      image: BRAND_ASSETS.images.panelDetail,
      to: '/equipment',
    },
    {
      id: 'pkg-audit',
      title: 'Site Engineering',
      subtitle: 'Consulting & maintenance',
      image: BRAND_ASSETS.images.engineerInspection,
      to: '/services',
    },
  ],
  facilitiesLeadText:
    'Experience dependable solar performance tailored to Skardu homes, commercial lodges, and high-load facilities.',
  facilitiesHeading: 'Premier Solar Systems and Engineering Services',
  facilitiesCtaLabel: 'See All',
  facilities: [
    {
      id: 'fac-res',
      title: 'Residential PV',
      image: BRAND_ASSETS.images.skarduVilla,
      heightClass: 'lg:h-[250px]',
      to: '/services',
    },
    {
      id: 'fac-inv',
      title: 'Hybrid Inverters',
      image: BRAND_ASSETS.images.equipmentShowroom,
      heightClass: 'lg:h-[295px]',
      to: '/equipment',
    },
    {
      id: 'fac-bat',
      title: 'LiFePO4 & Cells',
      image: BRAND_ASSETS.images.panelDetail,
      heightClass: 'lg:h-[355px]',
      to: '/equipment',
    },
    {
      id: 'fac-com',
      title: 'Commercial Arrays',
      image: BRAND_ASSETS.images.commercialArray,
      heightClass: 'lg:h-[295px]',
      to: '/projects',
    },
    {
      id: 'fac-mnt',
      title: 'Site Maintenance',
      image: BRAND_ASSETS.images.engineerInspection,
      heightClass: 'lg:h-[250px]',
      to: '/services',
    },
  ],
  terrainHeading: 'Engineered for Skardu’s Terrain and Climate',
  terrainDescription:
    'Led by Solar Project Engineer Ikhlaq Hussain (5 Years Experience), every array is built for Baltistan sun and snow loads.',
  terrainCtaLabel: 'More Info',
  terrainImageLeft: BRAND_ASSETS.images.skarduVilla,
  terrainImageTopCenter: BRAND_ASSETS.images.panelDetail,
  terrainImageBottomCenter: BRAND_ASSETS.images.engineerInspection,
  terrainImageRight: BRAND_ASSETS.images.industrialMicrogrid,
  labKicker: 'Interactive 3D System Visualizer',
  labHeading: 'Inspect Our 3D Solar Array & Storage Architecture',
  labSubtext:
    'Drag to orbit, adjust the Skardu sun angle, and switch between 5 kW, 15 kW, and 50 kW configurations.',
  reviewsHeading: 'The Words of Our Clients!',
  reviewsSubtext:
    '5.0★ rated on Google Maps across Skardu & Gilgit-Baltistan — click any review card to open Pak Macron Engineering Services on Google Maps.',
  servicesPageTitle: 'Complete Engineering Execution from Roof Survey to Maintenance',
  servicesPageSubtext:
    'Whether powering a home in Tufail Colony, a boutique lodge on College Road, or an industrial cold storage plant in Kachura, every project is engineered for Baltistan’s climate.',
  services: SERVICES,
  equipmentPageTitle: 'Solar Equipment & Component Catalog',
  equipmentPageSubtext:
    'Select inverters, N-Type TOPCon modules, LiFePO4 batteries, or protection kits to build your order quote or dispatch directly via WhatsApp.',
  calculatorsPageTitle: 'Load Sizing, Bill Offset & Battery Autonomy Calculators',
  calculatorsPageSubtext:
    'Every key press and slider adjustment provides crisp acoustic feedback while computing high-altitude photovoltaic performance tailored for Skardu’s elevation and seasonal sun hours.',
  projectsPageTitle: 'Completed Solar PV & Microgrid Installations',
  projectsPageSubtext:
    'From residential hybrid rooftops in Tufail Colony to cold storage microgrids in Kachura and diagnostic clinics in Shigar.',
  pageExtras: DEFAULT_PAGE_EXTRAS,
  demoAdminEmail: 'admin@pakmacron.pk',
  demoAdminPassword: 'PakMacron@2026',
};
