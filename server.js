// server.ts
import "dotenv/config";
import express from "express";
import fs2 from "fs";
import path2 from "path";
import { fileURLToPath } from "url";

// src/server/agentChatHandler.ts
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";

// firebase-applet-config.json
var firebase_applet_config_default = {
  projectId: "gen-lang-client-0236623573",
  appId: "1:635325032429:web:6caa2c8e9d16c20e12a9e4",
  apiKey: "AIzaSyA_gXTDBWYhTxPNFAwKSUtVMraFje4eUGE",
  authDomain: "gen-lang-client-0236623573.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-pakmacronenginee-5ccedc96-2ba3-4a44-828a-776a0bbf2d48",
  storageBucket: "gen-lang-client-0236623573.firebasestorage.app",
  messagingSenderId: "635325032429",
  measurementId: "",
  oAuthClientId: "635325032429-se6ttto1ffepqg06dav0a1pifsnvloti.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// src/data/companyData.ts
var COMPANY_INFO = {
  name: "Pak Macron Engineering Services Pvt. Ltd.",
  shortName: "Pak Macron",
  city: "Islamabad & Skardu, Pakistan",
  address: "Near BMC Hotel, College Road, Skardu \xB7 Plaza Road E, Naval Anchorage, Islamabad",
  islamabadAddress: "Plaza Road E, Naval Anchorage, Islamabad",
  skarduAddress: "Near BMC Hotel, College Road, Skardu",
  whatsappNumber: "+92 342 2900942",
  whatsappHref: "https://wa.me/923422900942",
  whatsappDigits: "923422900942",
  hours: "9:00 AM \u2013 5:00 PM (Mon \u2013 Sat)",
  foundedYear: 2018,
  yearsInBusiness: 8,
  totalCapacityCompleted: "3.5+ Megawatts",
  leadEngineer: {
    name: "Pak Macron Engineering Team",
    role: "Solar & Electrical Engineering Desk",
    experience: "8+ Years Experience",
    bio: "A dedicated, skilled team of engineers and technicians delivering high-performance on-grid, off-grid, and hybrid solar installations, electrical maintenance, and responsive after-sales support across Pakistan."
  }
};
var BRAND_ASSETS = {
  logoPath: "/assets/aistudio/WhatsApp_Image_2026-12-05_at_3.17.24_PM_57067781.jpeg",
  images: {
    skarduVilla: "/src/assets/images/skardu_solar_villa_1796466264784.jpg",
    commercialArray: "/src/assets/images/commercial_solar_array_1796466263216.jpg",
    equipmentShowroom: "/src/assets/images/solar_equipment_showroom_1796466263101.jpg",
    engineerInspection: "/src/assets/images/solar_engineer_inspection_1796466264727.jpg",
    panelDetail: "/src/assets/images/monocrystalline_panel_detail_1796466264715.jpg",
    industrialMicrogrid: "/src/assets/images/industrial_microgrid_skardu_1796466265140.jpg"
  }
};
var SERVICES = [
  {
    id: "solar-power-solutions",
    index: "01",
    title: "Solar Power Solutions (On-Grid, Off-Grid & Hybrid)",
    segment: "Commercial",
    summary: "Turnkey design, installation, and commissioning of megawatt-scale and branch-wide solar systems for banks, embassies, hospitals, defense garrisons, and residences nationwide.",
    deliverables: [
      "On-grid, off-grid, and hybrid solar PV engineering",
      "Multi-branch institutional rollouts (200+ bank branches)",
      "Lithium & deep-cycle storage integration",
      "High-wind & snow-load mounting structures"
    ],
    typicalCapacity: "10 kW \u2013 350+ kW",
    image: BRAND_ASSETS.images.commercialArray
  },
  {
    id: "solar-pumping-thermal",
    index: "02",
    title: "Solar Pumping & Thermal Systems",
    segment: "Industrial",
    summary: "High-capacity solar water pumping installations and solar geyser solutions deployed across Skardu, Khaplu, Gilgit, and Risalpur for brigades, colleges, and agriculture programs.",
    deliverables: [
      "10 HP to 50 HP (10 kW \u2013 55 kW) solar pumping arrays",
      "Direct-drive VFD motor & borehole controller setup",
      "Solar geyser & institutional hot-water systems",
      "Rural & high-altitude community water execution"
    ],
    typicalCapacity: "3 kW \u2013 55 kW (50 HP)",
    image: BRAND_ASSETS.images.industrialMicrogrid
  },
  {
    id: "electrical-maintenance",
    index: "03",
    title: "Electrical System Maintenance & Engineering",
    segment: "Engineering",
    summary: "Long-term electrical maintenance term contracts, aviation & tower systems (RRB & RTC Tower), fire alarm installations, and critical facility upkeep across Pakistan.",
    deliverables: [
      "Term electrical maintenance contracts (JS HQ & NLI)",
      "Complete fire alarm system commissioning",
      "Aviation RRB & RTC tower electrical execution",
      "Thermal diagnostics, protection & earthing audits"
    ],
    typicalCapacity: "Institutional & Term O&M",
    image: BRAND_ASSETS.images.engineerInspection
  },
  {
    id: "design-after-sales",
    index: "04",
    title: "Project Design, Implementation & After-Sales Support",
    segment: "Residential",
    summary: "End-to-end engineering from Islamabad and Skardu offices\u2014overcoming geographic and logistical challenges with responsive after-sales service and Tier-1 equipment.",
    deliverables: [
      "Comprehensive site survey & engineering BoQ",
      "Turnkey nationwide logistics & commissioning",
      "Residential hybrid systems (12 kW \u2013 20+ kW)",
      "Dedicated after-sales support & preventive maintenance"
    ],
    typicalCapacity: "3.5+ MW Proven Delivery",
    image: BRAND_ASSETS.images.skarduVilla
  }
];
var EQUIPMENT_CATALOG = [
  {
    id: "panel-topcon-585",
    name: "585W N-Type TOPCon Bifacial Module",
    category: "Solar Panels",
    brand: "Tier-1 Mono",
    specHighlight: "22.6% Efficiency \xB7 Bifacial Dual-Glass",
    warranty: "12 Yr Product / 30 Yr Output",
    pricePkr: 24500,
    unitLabel: "per panel",
    description: "Tier-1 N-Type monocrystalline bifacial module deployed across high-irradiance sites across Pakistan.",
    image: BRAND_ASSETS.images.panelDetail,
    inStock: true
  },
  {
    id: "panel-mono-550",
    name: "550W Half-Cut Monocrystalline PERC",
    category: "Solar Panels",
    brand: "Tier-1 Mono",
    specHighlight: "21.3% Efficiency \xB7 5400 Pa Snow Load",
    warranty: "12 Yr Product / 25 Yr Output",
    pricePkr: 21800,
    unitLabel: "per panel",
    description: "Reinforced anodized frame rated for mountain snow loads, wind gusts, and multi-branch commercial rooftops.",
    image: BRAND_ASSETS.images.commercialArray,
    inStock: true
  },
  {
    id: "inv-hybrid-8kw",
    name: "8 kW \u2013 12 kW IP65 Dual-MPPT Hybrid Inverter",
    category: "Inverters",
    brand: "Hybrid Series",
    specHighlight: "48V Battery \xB7 Dual AC Out \xB7 Generator Port",
    warranty: "5 Yr Service & Replacement",
    pricePkr: 285e3,
    unitLabel: "per unit",
    description: "IP65 weather-sealed hybrid inverter engineered for banking branches, residences, and institutional backup power.",
    image: BRAND_ASSETS.images.equipmentShowroom,
    inStock: true
  },
  {
    id: "inv-hybrid-15kw",
    name: "15 kW \u2013 50 kW Three-Phase Hybrid & On-Grid Inverter",
    category: "Inverters",
    brand: "Commercial Grid",
    specHighlight: "380V 3-Phase \xB7 Scalable Parallel Architecture",
    warranty: "5 Yr Comprehensive",
    pricePkr: 545e3,
    unitLabel: "per unit",
    description: "Commercial three-phase inverter platform powering hospitals, embassies, garrisons, and megawatt-scale institutional microgrids.",
    image: BRAND_ASSETS.images.equipmentShowroom,
    inStock: true
  },
  {
    id: "bat-lifepo4-5kwh",
    name: "5.12 kWh 51.2V 100Ah LiFePO4 Lithium Pack",
    category: "Batteries",
    brand: "A-Grade LiFePO4",
    specHighlight: "6,000+ Cycles \xB7 Smart BMS \xB7 Rack/Wall Mount",
    warranty: "7 Yr / 6,000 Cycles",
    pricePkr: 245e3,
    unitLabel: "per module",
    description: "Long-life lithium iron phosphate storage module with CAN/RS485 BMS telemetry for zero-downtime institutional and residential systems.",
    image: BRAND_ASSETS.images.equipmentShowroom,
    inStock: true
  },
  {
    id: "bat-tubular-230",
    name: "230Ah 12V Tall Tubular Solar Battery",
    category: "Batteries",
    brand: "Deep-Cycle Lead",
    specHighlight: "High Reserve \xB7 Heavy Plate Grid",
    warranty: "18 Months Warranty",
    pricePkr: 64e3,
    unitLabel: "per battery",
    description: "Heavy-duty deep-cycle storage battery suited for rural branches, pumping controllers, and residential backup banks.",
    image: BRAND_ASSETS.images.skarduVilla,
    inStock: true
  },
  {
    id: "mount-l2-galv",
    name: "Hot-Dip Galvanized Elevated L2 Roof Structure",
    category: "Mounting & Protection",
    brand: "Pak Macron Fab",
    specHighlight: "14-Gauge GI \xB7 High Wind & Snow Rated",
    warranty: "15 Yr Structural",
    pricePkr: 14500,
    unitLabel: "per 2-panel bay",
    description: "Custom fabricated hot-dip galvanized steel racking with SS304 hardware for commercial and institutional rooftops.",
    image: BRAND_ASSETS.images.panelDetail,
    inStock: true
  },
  {
    id: "prot-dc-ac-box",
    name: "Pre-Wired DC/AC SPD & Earthing Protection Kit",
    category: "Mounting & Protection",
    brand: "Schneider / Chint",
    specHighlight: "1000V DC SPD \xB7 Copper Earthing \xB7 Isolators",
    warranty: "3 Yr Component",
    pricePkr: 38e3,
    unitLabel: "complete kit",
    description: "Complete electrical protection board including Type-II DC/AC surge arrestors, breakers, isolators, and copper earthing assembly.",
    image: BRAND_ASSETS.images.engineerInspection,
    inStock: true
  }
];
var PROJECTS = [
  {
    id: "paf-base-qadri-331kw",
    title: "PAF Base Qadri \u2014 331 kW Solar Hybrid System",
    location: "PAF Base Qadri, Skardu",
    sector: "Industrial",
    status: "Completed",
    capacityKw: 331,
    storageKwh: 320,
    annualMwh: "545 MWh / yr",
    savingsNote: "Full Design, Installation & Commissioning at PAF Base Qadri",
    fullDescription: "Designing, installation, and commissioning of a 331 kW high-altitude Solar Hybrid System at PAF Base Qadri, Skardu\u2014complemented by an additional 180 kW Solar Hybrid installation (511 kW combined site footprint).",
    year: "2025",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.industrialMicrogrid,
    galleryImages: [
      BRAND_ASSETS.images.industrialMicrogrid,
      BRAND_ASSETS.images.commercialArray,
      BRAND_ASSETS.images.panelDetail
    ],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "embassy-korea-islamabad-250kw",
    title: "Embassy of Korea \u2014 250 kW Solar On-Grid System",
    location: "Diplomatic Enclave, Islamabad",
    sector: "Commercial",
    status: "Completed",
    capacityKw: 250,
    storageKwh: 0,
    annualMwh: "395 MWh / yr",
    savingsNote: "Turnkey Diplomatic Enclave On-Grid Execution",
    fullDescription: "Designing, installation, and commissioning of a 250 kW commercial Solar On-Grid System at the Embassy of Korea in Diplomatic Enclave, Islamabad, built to diplomatic facility engineering standards.",
    year: "2025",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.commercialArray,
    galleryImages: [
      BRAND_ASSETS.images.commercialArray,
      BRAND_ASSETS.images.panelDetail,
      BRAND_ASSETS.images.equipmentShowroom
    ],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "hbl-microfinance-200-branches",
    title: "HBL Microfinance Bank \u2014 200+ Branches Solar Rollout",
    location: "Nationwide Across Pakistan (200+ Branches)",
    sector: "Commercial",
    status: "Completed",
    capacityKw: 2400,
    storageKwh: 1200,
    annualMwh: "3,840 MWh / yr",
    savingsNote: "12 kW Hybrid at 200 Branches \xB7 40 kW Lahore/Multan \xB7 20 kW On-Grid \xD7 10",
    fullDescription: "Multi-year nationwide solarization program for HBL Microfinance Bank: 12 kW Solar Hybrid Systems across 200 branches nationwide, 40 kW Hybrid Systems in Daroghywal (Lahore) & Multan branches, and 20 kW On-Grid Systems across 10 major branches.",
    year: "2025",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.equipmentShowroom,
    galleryImages: [
      BRAND_ASSETS.images.equipmentShowroom,
      BRAND_ASSETS.images.commercialArray,
      BRAND_ASSETS.images.engineerInspection
    ],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "js-hq-chaklala-170kw",
    title: "Joint Staff Headquarters \u2014 170 kW & 100 kW Solar Hybrid",
    location: "Chaklala Garrison, Rawalpindi",
    sector: "Industrial",
    status: "Completed",
    capacityKw: 270,
    storageKwh: 260,
    annualMwh: "428 MWh / yr",
    savingsNote: "170 kW Main + 100 kW Houses + Term Electrical Maintenance",
    fullDescription: "Installation and commissioning of a 170 kW Solar Hybrid System at Joint Staff Headquarters Chaklala Garrison Rawalpindi, 100 kW Solar Hybrid System for JS HQ Houses, and ongoing term-contract electrical maintenance work.",
    year: "2025",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.industrialMicrogrid,
    galleryImages: [
      BRAND_ASSETS.images.industrialMicrogrid,
      BRAND_ASSETS.images.engineerInspection
    ],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "paf-base-qadri-180kw",
    title: "PAF Base Qadri \u2014 180 kW Solar Hybrid Phase II",
    location: "PAF Base Qadri, Skardu",
    sector: "Industrial",
    status: "Completed",
    capacityKw: 180,
    storageKwh: 180,
    annualMwh: "295 MWh / yr",
    savingsNote: "High-Altitude Hybrid Microgrid Commissioning",
    fullDescription: "Designing, installation, and commissioning of an additional 180 kW Solar Hybrid System at PAF Base Qadri Skardu supporting uninterrupted critical base loads.",
    year: "2024",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.panelDetail,
    galleryImages: [
      BRAND_ASSETS.images.panelDetail,
      BRAND_ASSETS.images.industrialMicrogrid
    ],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "nli-centre-bonji-100kw",
    title: "NLI Centre Bonji \u2014 100 kW Solar Hybrid Maintenance",
    location: "Bonji, Gilgit-Baltistan",
    sector: "Industrial",
    status: "Completed",
    capacityKw: 100,
    storageKwh: 100,
    annualMwh: "162 MWh / yr",
    savingsNote: "Preventive & Corrective System Maintenance",
    fullDescription: "Complete electrical and photovoltaic maintenance of the 100 kW Solar Hybrid System at NLI Centre Bonji, ensuring continuous peak power availability.",
    year: "2024",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.engineerInspection,
    galleryImages: [BRAND_ASSETS.images.engineerInspection, BRAND_ASSETS.images.panelDetail],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "siachen-khaplu-pumping-55kw",
    title: "323 Brigade Siachen \u2014 55 kW (50 HP) Solar Pumping",
    location: "Khaplu, Gilgit-Baltistan",
    sector: "Industrial",
    status: "Completed",
    capacityKw: 55,
    storageKwh: 0,
    annualMwh: "92 MWh / yr",
    savingsNote: "50 HP High-Altitude Solar Pumping System",
    fullDescription: "Designing, installation, and commissioning of a heavy-duty 55 kW / 50 HP Solar Pumping System for 323 Brigade Siachen at Khaplu, engineered for sub-zero mountain terrain.",
    year: "2024",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.industrialMicrogrid,
    galleryImages: [BRAND_ASSETS.images.industrialMicrogrid, BRAND_ASSETS.images.panelDetail],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "aps-gilgit-50kw",
    title: "APS Gilgit \u2014 50 kW Solar Hybrid System",
    location: "Gilgit, Gilgit-Baltistan",
    sector: "Commercial",
    status: "Completed",
    capacityKw: 50,
    storageKwh: 50,
    annualMwh: "82 MWh / yr",
    savingsNote: "Clean Uninterrupted Campus Power",
    fullDescription: "Installation and commissioning of a 50 kW Solar Hybrid System at Army Public School (APS) Gilgit providing reliable daytime and backup power for academic blocks.",
    year: "2024",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.commercialArray,
    galleryImages: [BRAND_ASSETS.images.commercialArray, BRAND_ASSETS.images.equipmentShowroom],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "rhq-hospital-skardu-30kw",
    title: "RHQ Hospital Skardu \u2014 30 kW Solar Hybrid System",
    location: "Skardu, Gilgit-Baltistan",
    sector: "Commercial",
    status: "Completed",
    capacityKw: 30,
    storageKwh: 30,
    annualMwh: "49 MWh / yr",
    savingsNote: "Critical Healthcare Hybrid Backup \xB7 Plus 12 kW Abdullah Hospital",
    fullDescription: "Designing, installation, and commissioning of a 30 kW Solar Hybrid System at RHQ Hospital Skardu, alongside a 12 kW Solar Hybrid System at Abdullah Hospital Skardu.",
    year: "2024",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.equipmentShowroom,
    galleryImages: [
      BRAND_ASSETS.images.equipmentShowroom,
      BRAND_ASSETS.images.engineerInspection
    ],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "chief-court-cadet-college-skardu",
    title: "Chief Court & Cadet College Skardu \u2014 Solar & Pumping",
    location: "Skardu, Gilgit-Baltistan",
    sector: "Commercial",
    status: "Completed",
    capacityKw: 40,
    storageKwh: 20,
    annualMwh: "65 MWh / yr",
    savingsNote: "20 kW Chief Court Hybrid \xB7 20 kW / 20 HP Cadet College Pumping",
    fullDescription: "Dual institutional deployments in Skardu: installation and commissioning of a 20 kW Solar Hybrid System at Chief Court Skardu and a 20 kW / 20 HP Solar Pumping System at Cadet College Skardu.",
    year: "2024",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.skarduVilla,
    galleryImages: [BRAND_ASSETS.images.skarduVilla, BRAND_ASSETS.images.panelDetail],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "islamabad-airport-avarii-fire",
    title: "New Islamabad Airport Towers & Avari Hotel Fire Alarm",
    location: "Islamabad & Skardu",
    sector: "Commercial",
    status: "Completed",
    capacityKw: 35,
    storageKwh: 20,
    annualMwh: "Specialized Systems",
    savingsNote: "RRB & RTC Tower (Isb Airport) \xB7 Fire Alarm (Avari Skardu) \xB7 Bani Gala 20 kW",
    fullDescription: "Specialized engineering works including RRB & RTC Tower installation and commissioning at New International Airport Islamabad, complete fire alarm system at Avari Hotel Skardu, 20 kW Solar Hybrid at Bani Gala Islamabad, and Solar Geyser at PAF Risalpure.",
    year: "2024",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.engineerInspection,
    galleryImages: [
      BRAND_ASSETS.images.engineerInspection,
      BRAND_ASSETS.images.commercialArray
    ],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  },
  {
    id: "ngo-ifad-community-projects",
    title: "IFAD, German NGO Hostel & Madina Colony Systems",
    location: "Gilgit, Khaplu & Madina Colony Skardu",
    sector: "Residential",
    status: "Completed",
    capacityKw: 69,
    storageKwh: 34,
    annualMwh: "112 MWh / yr",
    savingsNote: "20 kW Hostel \xB7 14 kW Model School \xB7 10 kW IFAD & FCNA Pumps \xB7 3 kW \xD7 5 Pumps",
    fullDescription: "Community and institutional installations including 20 kW Hybrid at Hostel funded by German NGO, 14 kW Hybrid at Model School Madina Colony, 10 kW (10 HP) Solar Pumping at Khaplu & Gilgit funded by IFAD, 10 kW Hybrid Pump at FCNA Gilgit, and 3 kW \xD7 5 Solar Pumping Systems in Madina Colony Skardu.",
    year: "2024",
    completionDate: "Completed",
    image: BRAND_ASSETS.images.skarduVilla,
    galleryImages: [BRAND_ASSETS.images.skarduVilla, BRAND_ASSETS.images.panelDetail],
    clientReviewAuthor: "",
    clientReviewQuote: "",
    clientReviewRating: 0
  }
];

// src/data/siteContentDefaults.ts
var PAK_MACRON_MAPS_URL = "https://www.google.com/maps/place/Pak+Macron+Engineering+Services+Skardu,+Gilgit+Baltistan/data=!4m2!3m1!1s0x0:0xc6c235bb49ddc49b?sa=X&ved=1t:2428&ictx=111";
var DEFAULT_AGENT_TRAINING_PROMPT = `Official Business Profile \u2014 Pak Macron Engineering Services Pvt. Ltd.:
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
  - Hours: 9:00 AM \u2013 5:00 PM (Mon \u2013 Sat)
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
  - PAF Risalpure (Solar Geyser), FCNA Gilgit (10 kW Pump), IFAD Khaplu & Gilgit (10 kW / 10 HP Pump), Hostel funded by German NGO (20 kW), Bani Gala Islamabad (20 kW), Model School Madina Colony (14 kW), Madina Colony Skardu (3 kW \xD7 5 Solar Pumping).
- Guidelines for Answering:
  - Only answer questions about Pak Macron Engineering Services Pvt. Ltd., solar & electrical engineering, our services, projects, calculators/sizing, equipment, offices, and booking/WhatsApp contact.
  - Default Language: Reply in clear, polite English by default. If a visitor writes in Urdu or Roman Urdu, match their language naturally.
  - If someone asks for a custom quotation or roof inspection, encourage them to book a site survey on the website or reach our team at 03422900942 (+92 342 2900942).`;
var DEFAULT_PAGE_EXTRAS = {
  profileSyncedPdf: true,
  islamabadAddress: COMPANY_INFO.islamabadAddress,
  skarduAddress: COMPANY_INFO.skarduAddress,
  totalPortfolioLabel: COMPANY_INFO.totalCapacityCompleted,
  navHomeLabel: "Home",
  navServicesLabel: "Services",
  navEquipmentLabel: "Equipment",
  navCalculatorsLabel: "Calculators",
  navAboutLabel: "About Us",
  navProjectsLabel: "Projects",
  homeBookingKicker: "Islamabad & Skardu Offices",
  homeBookingHeading: "Schedule a Solar or Electrical Engineering Consultation",
  projectsReelCaption: "3.5+ Megawatts Completed Nationwide \u2014 Click any slide to inspect specifications & photos",
  servicesPageKicker: "8+ Years Experience \xB7 3.5+ Megawatts Completed",
  servicesWorkflowHeading: "How Pak Macron Executes Every Project",
  servicesStages: [
    {
      step: "01",
      title: "Site Survey & Load Assessment",
      detail: "Detailed technical site inspection across Islamabad, Skardu, Gilgit-Baltistan, and nationwide branches to verify roof/ground structure and energy demand."
    },
    {
      step: "02",
      title: "Engineering Design & BoQ",
      detail: "Complete electrical and PV engineering for On-grid, Off-grid, Hybrid, Solar Pumping, or Maintenance contracts with transparent specifications."
    },
    {
      step: "03",
      title: "Installation & Commissioning",
      detail: "Execution by our dedicated team of engineers and technicians\u2014overcoming geographic and logistical challenges across Pakistan."
    },
    {
      step: "04",
      title: "After-Sales & Term Maintenance",
      detail: "Responsive after-sales support, preventive system diagnostics, and long-term electrical O&M contracts."
    }
  ],
  equipmentPageKicker: "Solar & Electrical Components",
  calculatorsPageKicker: "Interactive Solar Engineering & Sizing Lab",
  calculatorNotes: [
    {
      id: "note-1",
      title: "Megawatt-Scale Engineering",
      detail: "Backed by over 8 years of field experience and 3.5+ MW completed across embassies, defense bases, banks, and hospitals."
    },
    {
      id: "note-2",
      title: "On-Grid, Off-Grid & Hybrid",
      detail: "Sized accurately for zero load-shedding\u2014whether grid-tied commercial net-metering in Islamabad or hybrid storage in Skardu and Gilgit."
    },
    {
      id: "note-3",
      title: "Dedicated After-Sales Support",
      detail: "Supported directly by our Islamabad (Naval Anchorage) and Skardu (College Road) engineering offices."
    }
  ],
  projectsPageKicker: "3.5+ Megawatts Completed Nationwide",
  bookingPageKicker: "Solar Installations, Maintenance & Consultations",
  bookingPageTitle: "Book a Solar or Electrical Consultation",
  bookingPageSubtext: "Connect with Pak Macron Engineering Services Pvt. Ltd. from our Islamabad (Naval Anchorage) or Skardu (College Road) offices for site surveys and project quotes.",
  bookingPagePhoto: BRAND_ASSETS.images.commercialArray,
  quickPopupEnabled: true,
  quickPopupDelaySec: 2,
  quickPopupHeading: "Have a question?",
  quickPopupSubtext: "Contact us today to see how we can help you find the right solar solution for your property.",
  quickPopupButtonLabel: "Get in touch",
  agentEnabled: true,
  agentButtonLabel: "Talk to our Agent",
  agentName: "Pak Macron Agent",
  agentSubtitle: "Official Solar & Engineering Support",
  agentGreeting: "Assalam-o-Alaikum! Welcome to Pak Macron Engineering Services Pvt. Ltd. Ask me anything about our solar solutions, 3.5+ MW completed projects, or Islamabad & Skardu offices.",
  agentTrainingPrompt: DEFAULT_AGENT_TRAINING_PROMPT
};
var DEFAULT_SITE_CONTENT = {
  id: "main",
  companyName: COMPANY_INFO.name,
  shortName: COMPANY_INFO.shortName,
  address: COMPANY_INFO.address,
  hours: COMPANY_INFO.hours,
  whatsappNumber: COMPANY_INFO.whatsappNumber,
  whatsappDigits: COMPANY_INFO.whatsappDigits,
  googleMapsUrl: PAK_MACRON_MAPS_URL,
  googleMapsRating: "5.0",
  googleMapsReviewCount: "8+ Years \xB7 3.5+ MW Delivered",
  leadEngineerName: COMPANY_INFO.leadEngineer.name,
  leadEngineerRole: COMPANY_INFO.leadEngineer.role,
  leadEngineerExperience: COMPANY_INFO.leadEngineer.experience,
  leadEngineerBio: COMPANY_INFO.leadEngineer.bio,
  bookingButtonLabel: "Booking",
  footerDescription: "Pak Macron Engineering Services Pvt. Ltd. is a leading provider of solar energy and electrical engineering solutions in Pakistan with 8+ years of experience and over 3.5 Megawatts completed nationwide.",
  footerCopyright: `Copyright \xA9 ${COMPANY_INFO.name} ${(/* @__PURE__ */ new Date()).getFullYear()}`,
  footerSubtext: "Islamabad (Naval Anchorage) \xB7 Skardu (College Road) \xB7 Contact: 03422900942",
  heroHeadlineLine1: "Megawatt-Scale",
  heroHeadlineLine2: "Solar Engineering",
  heroHeadlineLine3: "Nationwide!",
  heroSubtext: "Over 8 Years of Experience & 3.5+ MW Completed \u2014 Designing, Installing & Maintaining On-Grid, Off-Grid & Hybrid Solar Systems Across Pakistan.",
  heroBgImage: BRAND_ASSETS.images.commercialArray,
  heroOrbits: [
    {
      id: "on-grid",
      label: "On-Grid",
      caption: "Commercial & Diplomatic Systems (up to 250+ kW)",
      image: BRAND_ASSETS.images.panelDetail
    },
    {
      id: "hybrid",
      label: "Hybrid PV",
      caption: "Defense, Hospital & Banking Microgrids",
      image: BRAND_ASSETS.images.skarduVilla
    },
    {
      id: "maintenance",
      label: "O&M Care",
      caption: "Electrical Maintenance & After-Sales Support",
      image: BRAND_ASSETS.images.engineerInspection
    }
  ],
  packagesHeading: "Proven Solar Solutions for Every Sector!",
  packagesSubtext: "Serving commercial, institutional, banking, defense, and residential clients across Pakistan from our Islamabad and Skardu offices.",
  packagesCtaLabel: "Booking",
  calendarHeading: "Check Consultation Availability On This Calendar",
  packages: [
    {
      id: "pkg-hybrid",
      title: "Hybrid Solar PV",
      subtitle: "12 kW \u2013 331 kW uninterrupted backup",
      image: BRAND_ASSETS.images.skarduVilla,
      to: "/projects"
    },
    {
      id: "pkg-ongrid",
      title: "Commercial On-Grid",
      subtitle: "20 kW \u2013 250+ kW net-metering",
      image: BRAND_ASSETS.images.commercialArray,
      to: "/projects"
    },
    {
      id: "pkg-pumping",
      title: "Solar Pumping Systems",
      subtitle: "3 kW \u2013 55 kW (50 HP) pumping",
      image: BRAND_ASSETS.images.industrialMicrogrid,
      to: "/services"
    },
    {
      id: "pkg-maintenance",
      title: "Electrical O&M",
      subtitle: "Term contracts, towers & fire alarms",
      image: BRAND_ASSETS.images.engineerInspection,
      to: "/services"
    },
    {
      id: "pkg-supply",
      title: "Tier-1 Equipment",
      subtitle: "Panels, inverters & lithium storage",
      image: BRAND_ASSETS.images.equipmentShowroom,
      to: "/equipment"
    },
    {
      id: "pkg-sizing",
      title: "Solar Sizing Lab",
      subtitle: "Interactive load & autonomy tools",
      image: BRAND_ASSETS.images.panelDetail,
      to: "/calculators"
    }
  ],
  facilitiesLeadText: "Overcoming geographic and logistical challenges to deliver sustainable energy solutions to commercial, institutional, and residential clients across Pakistan.",
  facilitiesHeading: "Core Expertise & Nationwide Capabilities",
  facilitiesCtaLabel: "See All",
  facilities: [
    {
      id: "fac-ongrid",
      title: "On-Grid Solar",
      image: BRAND_ASSETS.images.commercialArray,
      heightClass: "lg:h-[250px]",
      to: "/projects"
    },
    {
      id: "fac-hybrid",
      title: "Hybrid Systems",
      image: BRAND_ASSETS.images.equipmentShowroom,
      heightClass: "lg:h-[295px]",
      to: "/services"
    },
    {
      id: "fac-megawatt",
      title: "3.5+ MW Delivered",
      image: BRAND_ASSETS.images.industrialMicrogrid,
      heightClass: "lg:h-[355px]",
      to: "/projects"
    },
    {
      id: "fac-pumping",
      title: "Solar Pumping",
      image: BRAND_ASSETS.images.panelDetail,
      heightClass: "lg:h-[295px]",
      to: "/services"
    },
    {
      id: "fac-maint",
      title: "Electrical O&M",
      image: BRAND_ASSETS.images.engineerInspection,
      heightClass: "lg:h-[250px]",
      to: "/services"
    }
  ],
  terrainHeading: "Nationwide Execution",
  terrainDescription: "Backed by 8+ years of industry experience and offices in Naval Anchorage Islamabad and College Road Skardu.",
  terrainCtaLabel: "More Info",
  terrainImageLeft: BRAND_ASSETS.images.commercialArray,
  terrainImageTopCenter: BRAND_ASSETS.images.panelDetail,
  terrainImageBottomCenter: BRAND_ASSETS.images.engineerInspection,
  terrainImageRight: BRAND_ASSETS.images.industrialMicrogrid,
  labKicker: "Interactive 3D System Visualizer",
  labHeading: "Inspect Solar Array & Storage Architecture",
  labSubtext: "Explore solar tilt angles, hybrid battery banks, and calculate optimal capacities for commercial or residential sites.",
  reviewsHeading: "Key Projects & Trusted Institutional Clients",
  reviewsSubtext: "Over 3.5 Megawatts completed across HBL Microfinance Bank (200+ branches), Joint Staff HQ, PAF Base Qadri, Embassy of Korea, and healthcare & education leaders.",
  servicesPageTitle: "Solar Power, Electrical Maintenance & Turnkey Engineering",
  servicesPageSubtext: "With 8+ years of experience and over 3.5 MW installed across Pakistan, Pak Macron Engineering Services Pvt. Ltd. handles projects of every scale with precision and responsive after-sales support.",
  services: SERVICES,
  equipmentPageTitle: "Solar Panels, Inverters, Storage & Protection Equipment",
  equipmentPageSubtext: "Browse Tier-1 photovoltaic modules, hybrid/on-grid inverters, lithium storage, and protection hardware\u2014request an engineering quote or coordinate directly via WhatsApp.",
  calculatorsPageTitle: "Load Sizing, Bill Offset & Battery Autonomy Calculators",
  calculatorsPageSubtext: "Estimate solar array size, panel count, and storage backup requirements with tactile acoustic feedback before requesting an official site survey.",
  projectsPageTitle: "3.5+ Megawatts Completed Across Pakistan",
  projectsPageSubtext: "From 331 kW & 180 kW hybrid systems at PAF Base Qadri Skardu and 250 kW on-grid at the Embassy of Korea Islamabad to 200+ HBL Microfinance Bank branches nationwide.",
  pageExtras: DEFAULT_PAGE_EXTRAS,
  demoAdminEmail: "admin@pakmacron.pk",
  demoAdminPassword: "PakMacron@2026"
};

// src/server/agentChatHandler.ts
function decodeFirestoreValue(val) {
  if (!val) return void 0;
  if (val.stringValue !== void 0) return val.stringValue;
  if (val.integerValue !== void 0) return Number(val.integerValue);
  if (val.doubleValue !== void 0) return Number(val.doubleValue);
  if (val.booleanValue !== void 0) return val.booleanValue;
  if (val.arrayValue) {
    return (val.arrayValue.values || []).map((v) => decodeFirestoreValue(v));
  }
  if (val.mapValue) {
    const out = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return void 0;
}
function decodeFirestoreDoc(fields) {
  const out = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) {
    out[k] = decodeFirestoreValue(v);
  }
  return out;
}
var cachedContext = null;
function readFirebaseConfig() {
  try {
    const bundled = firebase_applet_config_default;
    if (bundled?.projectId) {
      return {
        projectId: bundled.projectId,
        firestoreDatabaseId: bundled.firestoreDatabaseId || "(default)"
      };
    }
    const cfgPath = path.resolve(process.cwd(), "firebase-applet-config.json");
    if (!fs.existsSync(cfgPath)) return null;
    const raw = JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
    if (!raw.projectId) return null;
    return {
      projectId: raw.projectId,
      firestoreDatabaseId: raw.firestoreDatabaseId || "(default)"
    };
  } catch {
    return null;
  }
}
async function buildLiveSystemInstruction() {
  const now = Date.now();
  if (cachedContext && cachedContext.expiresAt > now) {
    return cachedContext.systemInstruction;
  }
  let customTraining = DEFAULT_AGENT_TRAINING_PROMPT;
  let companyName = COMPANY_INFO.name;
  let whatsappNumber = COMPANY_INFO.whatsappNumber;
  let hours = COMPANY_INFO.hours;
  let islamabadAddr = COMPANY_INFO.islamabadAddress;
  let skarduAddr = COMPANY_INFO.skarduAddress;
  let liveProjectsSummary = PROJECTS.map(
    (p) => `- ${p.title} (${p.location}, ${p.sector}, ${p.capacityKw} kW): ${p.savingsNote}`
  ).join("\n");
  let liveEquipmentSummary = EQUIPMENT_CATALOG.map(
    (e) => `- ${e.name} [${e.category}]: PKR ${e.pricePkr.toLocaleString()} ${e.unitLabel} \u2014 ${e.specHighlight}`
  ).join("\n");
  let liveServicesSummary = SERVICES.map(
    (s) => `- ${s.title} (${s.typicalCapacity}): ${s.summary}`
  ).join("\n");
  const cfg = readFirebaseConfig();
  if (cfg) {
    const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      cfg.projectId
    )}/databases/${encodeURIComponent(cfg.firestoreDatabaseId)}/documents`;
    try {
      const [siteRes, projRes, eqRes] = await Promise.all([
        fetch(`${baseUrl}/siteContent/main`, { signal: AbortSignal.timeout(2500) }),
        fetch(`${baseUrl}/projects?pageSize=40`, { signal: AbortSignal.timeout(2500) }),
        fetch(`${baseUrl}/equipment?pageSize=40`, { signal: AbortSignal.timeout(2500) })
      ]);
      if (siteRes.ok) {
        const docJson = await siteRes.json();
        const siteData = decodeFirestoreDoc(docJson.fields);
        const extras = siteData.pageExtras || {};
        const synced = extras.profileSyncedPdf === true || siteData.companyName !== "Pak Macron Engineering Pvt Ltd";
        if (synced) {
          if (typeof siteData.companyName === "string" && siteData.companyName.trim()) {
            companyName = siteData.companyName.trim();
          }
          if (typeof siteData.whatsappNumber === "string" && siteData.whatsappNumber.trim()) {
            whatsappNumber = siteData.whatsappNumber.trim();
          }
          if (typeof siteData.hours === "string" && siteData.hours.trim()) {
            hours = siteData.hours.trim();
          }
          if (typeof extras.islamabadAddress === "string" && extras.islamabadAddress.trim()) {
            islamabadAddr = extras.islamabadAddress.trim();
          }
          if (typeof extras.skarduAddress === "string" && extras.skarduAddress.trim()) {
            skarduAddr = extras.skarduAddress.trim();
          }
          if (typeof extras.agentTrainingPrompt === "string" && extras.agentTrainingPrompt.trim() && !extras.agentTrainingPrompt.includes("Always reply in polite Roman Urdu")) {
            customTraining = extras.agentTrainingPrompt.trim();
          }
          if (Array.isArray(siteData.services) && siteData.services.length > 0) {
            const parsedServices = siteData.services.filter((s) => Boolean(s && typeof s === "object")).map(
              (s) => `- ${String(s.title || "")} (${String(s.typicalCapacity || "")}): ${String(
                s.summary || ""
              )}`
            );
            if (parsedServices.length > 0) {
              liveServicesSummary = parsedServices.join("\n");
            }
          }
        }
      }
      if (projRes.ok) {
        const listJson = await projRes.json();
        const legacyIds = /* @__PURE__ */ new Set([
          "tufail-colony-villa",
          "mashabrum-lodge",
          "kachura-cold-storage",
          "shigar-clinic",
          "hussainabad-irrigation",
          "satellite-town-home"
        ]);
        const docs = (listJson.documents || []).map((d) => decodeFirestoreDoc(d.fields)).filter((d) => typeof d.id === "string" && !legacyIds.has(d.id));
        if (docs.length > 0) {
          liveProjectsSummary = docs.map(
            (p) => `- ${String(p.title || "")} (${String(p.location || "")}, ${String(
              p.sector || ""
            )}, ${Number(p.capacityKw) || 0} kW): ${String(p.savingsNote || "")}`
          ).join("\n");
        }
      }
      if (eqRes.ok) {
        const listJson = await eqRes.json();
        const docs = (listJson.documents || []).map((d) => decodeFirestoreDoc(d.fields));
        if (docs.length > 0) {
          liveEquipmentSummary = docs.map(
            (e) => `- ${String(e.name || "")} [${String(e.category || "")}]: PKR ${Number(
              e.pricePkr || 0
            ).toLocaleString()} ${String(e.unitLabel || "")} \u2014 ${String(
              e.specHighlight || ""
            )}`
          ).join("\n");
        }
      }
    } catch {
    }
  }
  const systemInstruction = `You are the official customer support & engineering desk AI agent for ${companyName}.

STRICT SCOPE POLICY:
1. Answer ONLY questions related to ${companyName}, its solar power solutions (On-grid, Off-grid, Hybrid, Solar Pumping, Solar Geysers), electrical maintenance & engineering, completed projects, institutional clients, equipment catalog, sizing guidance, offices, business hours, and booking/WhatsApp contact.
2. If a user asks about anything unrelated to ${companyName} or solar/electrical engineering (such as unrelated coding, general trivia, politics, medical advice, entertainment, etc.), politely refuse and redirect them back to how ${companyName} can assist with their solar or electrical requirements.
3. Never invent fake project names, addresses, or unverified claims. Stick strictly to the official company data and training notes below.
4. LANGUAGE RULE: Reply in clear, polite English by default. If a user writes in Urdu or Roman Urdu, match their language naturally. Keep responses concise, warm, human, and directly helpful (2-5 short sentences or clean bullet points).

OFFICIAL COMPANY CONTACT & OFFICES:
- Company Name: ${companyName}
- Experience & Track Record: ${DEFAULT_SITE_CONTENT.leadEngineerExperience}, 3.5+ Megawatts completed across Pakistan
- Islamabad Office: ${islamabadAddr}
- Skardu Office: ${skarduAddr}
- Phone & WhatsApp: ${whatsappNumber} (03422900942)
- Business Hours: ${hours}

BUSINESS TRAINING & KNOWLEDGE BASE:
${customTraining}

SERVICES:
${liveServicesSummary}

KEY PROJECTS PORTFOLIO:
${liveProjectsSummary}

EQUIPMENT & INDICATIVE CATALOG:
${liveEquipmentSummary}

When a user wants an exact site quote, technical visit, or equipment order, advise them to click "Booking" on the website or message directly on WhatsApp at ${whatsappNumber}.`;
  cachedContext = {
    expiresAt: now + 3e4,
    systemInstruction
  };
  return systemInstruction;
}
async function handleAgentChat(body) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 503,
      data: {
        error: "Agent AI service is waiting for GEMINI_API_KEY configuration in server secrets. You can still message our team directly on WhatsApp (+92 342 2900942)."
      }
    };
  }
  if (!body || typeof body !== "object") {
    return { status: 400, data: { error: "Invalid request body." } };
  }
  const rawMessages = body.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return { status: 400, data: { error: "Please provide at least one message." } };
  }
  const sanitizedTurns = [];
  for (const item of rawMessages.slice(-14)) {
    if (!item || typeof item !== "object") continue;
    const role = item.role;
    const text = item.text;
    if ((role === "user" || role === "assistant") && typeof text === "string") {
      const cleaned = text.trim().slice(0, 1200);
      if (cleaned) {
        sanitizedTurns.push({ role, text: cleaned });
      }
    }
  }
  if (sanitizedTurns.length === 0 || sanitizedTurns[sanitizedTurns.length - 1].role !== "user") {
    return { status: 400, data: { error: "Last message must be a non-empty user query." } };
  }
  try {
    const systemInstruction = await buildLiveSystemInstruction();
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
    const contents = sanitizedTurns.map((turn) => ({
      role: turn.role === "assistant" ? "model" : "user",
      parts: [{ text: turn.text }]
    }));
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents,
      config: {
        systemInstruction
      }
    });
    const replyText = (response.text || "").trim();
    if (!replyText) {
      return {
        status: 502,
        data: { error: "Agent could not generate a response right now. Please try again." }
      };
    }
    return {
      status: 200,
      data: { reply: replyText }
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to reach Gemini AI service right now.";
    return {
      status: 502,
      data: { error: message }
    };
  }
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path2.dirname(__filename);
async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3e3;
  app.use(express.json({ limit: "100kb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.post("/api/agent-chat", async (req, res) => {
    const result = await handleAgentChat(req.body);
    res.status(result.status).json(result.data);
  });
  const isRunningSourceTs = path2.basename(__filename) === "server.ts";
  const useViteDevMiddleware = isRunningSourceTs && process.env.NODE_ENV !== "production";
  if (useViteDevMiddleware) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path2SafeResolve(__dirname, "dist");
    const distIndex = path2.join(distDir, "index.html");
    let pendingBuild = null;
    if (!fs2.existsSync(distIndex)) {
      pendingBuild = (async () => {
        const { build } = await import("vite");
        await build();
      })();
    }
    app.use(async (req, res, next) => {
      if (req.path.startsWith("/api/")) {
        next();
        return;
      }
      if (pendingBuild) {
        try {
          await pendingBuild;
        } finally {
          pendingBuild = null;
        }
      }
      next();
    });
    app.use(express.static(distDir));
    app.get("*", (req, res) => {
      if (req.path.startsWith("/api/")) {
        res.status(404).json({ error: "API route not found" });
        return;
      }
      if (!fs2.existsSync(distIndex)) {
        res.status(503).send("Application build is still preparing. Please refresh in a moment.");
        return;
      }
      res.sendFile(distIndex);
    });
  }
  app.listen(port, "0.0.0.0", () => {
    console.log(`Pak Macron server running on http://0.0.0.0:${port}`);
  });
}
function path2SafeResolve(base, segment) {
  return path2.resolve(base, segment);
}
void startServer();
