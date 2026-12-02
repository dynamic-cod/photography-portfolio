import type { FilterCategory } from "./photos";

export type GearCategory = "Capture" | "Optics" | "Lightroom";

export interface GearItem {
  category: GearCategory;
  name: string;
  notes: string;
}

export interface SeriesMeta {
  code: string;
  title: string;
  description: string;
}

export interface SocialLink {
  label: string;
  handle: string;
  url: string;
}

export interface SiteConfig {
  name: string;
  archiveTitle: string;
  affiliation?: string;
  role: string;
  location: string;
  availability: string;
  email: string;
  bio: string[];
  focusAreas: string[];
  series: Record<FilterCategory, SeriesMeta>;
  gear: GearItem[];
  socials: SocialLink[];
}

export const siteConfig: SiteConfig = {
  name: "Asif Khan",
  archiveTitle: "ASIF KHAN — VISUAL ARCHIVE",
  affiliation: "Student at Aligarh Muslim University",
  role: "Portrait & Street Photographer",
  location: "Aligarh, India",
  availability:
    "Available for editorial commissions, natural-light portraits, and AMU campus sessions.",
  email: "fire.asif2@gmail.com",
  bio: [
    "Asif Khan is a photographer based in Aligarh, India, working across natural-light portraiture, street observation, and visual travel essays. His work centers on unscripted human presence, quiet light, and the geometry of everyday spaces.",
    "Working with pocket-sized optics and uncompressed RAW workflows, he favors unobtrusive framing and restrained color grading over heavy manipulation.",
  ],
  focusAreas: [
    "Natural-Light & Environmental Portraiture",
    "Telephoto Street & Candid Observation",
    "Travel & Architectural Visual Essays",
    "High-Contrast Monochrome & Low-Light Studies",
  ],
  series: {
    All: {
      code: "ARC-00",
      title: "Complete Index",
      description: "Full curated archive across color and monochrome series.",
    },
    Portraits: {
      code: "PRT-01",
      title: "Studies in Presence",
      description:
        "Intimate, natural-light portraits focused on expression, posture, and quiet character.",
    },
    Street: {
      code: "STR-02",
      title: "Unseen & Candid",
      description:
        "Unobtrusive street moments and compressed telephoto compositions captured in public spaces.",
    },
    Travel: {
      code: "TRV-03",
      title: "Field Notes",
      description:
        "Visual dispatches from journeys, historic corridors, and changing landscapes.",
    },
    Monochrome: {
      code: "MON-04",
      title: "Shadow & Form",
      description:
        "High-contrast black-and-white studies emphasizing light, geometry, and texture.",
    },
    ArtBelleza: {
      code: "EVT-05",
      title: "ArtBelleza Exhibition",
      description:
        "Documentary coverage of the ArtBelleza fine-arts showcase at AMU Aligarh—installations, canvases, and open-air walkthroughs.",
    },
    Mizraab: {
      code: "EVT-06",
      title: "Mizraab — Live Stage",
      description:
        "Concert and stage photography from the Mizraab cultural night at AMU Aligarh across deep stage washes and solo spotlights.",
    },
  },
  gear: [
    {
      category: "Capture",
      name: "Samsung Galaxy S25 Ultra",
      notes:
        "Primary pocket camera shooting uncompressed RAW and manual Pro exposures.",
    },
    {
      category: "Optics",
      name: "23mm Main & 70mm–115mm Telephoto Array",
      notes:
        "Multi-lens optical system used for wide environmental context and compressed street framing.",
    },
    {
      category: "Lightroom",
      name: "Mobile & Desktop RAW Grading",
      notes:
        "Tonal shaping, perspective correction, and archival color profiling.",
    },
  ],
  socials: [
    {
      label: "Instagram",
      handle: "@frameshutt.r",
      url: "https://instagram.com/frameshutt.r",
    },
  ],
};
