/**
 * OpenTeamHQ Workshop Equipment Catalog Configuration
 * Edit the values below to brand this catalog & print-to-PDF Sponsor Proposal for your FRC team.
 * Zero tracking, zero cookies, zero external requests.
 */
window.TEAM_CATALOG_CONFIG = {
  teamNumber: "0000",
  teamName: "Your FRC Team Name",
  location: "City, State / Country",
  contactEmail: "sponsors@team0000.org",
  website: "https://team0000.org",
  seasonLabel: "2027 Season",

  // Brand colors (sRGB hex, TypeUI Clean default)
  primaryColor: "#3B82F6",
  accentColor: "#8B5CF6",

  // Default currency: "USD" | "EUR" | "TRY" | "CAD"
  defaultCurrency: "USD",

  // Editable baseline FX rates relative to 1 USD (update anytime in the FX panel)
  fxRatesPerUsd: {
    USD: 1,
    EUR: 0.92,
    TRY: 36.5,
    CAD: 1.38
  },

  // Proposal intro paragraph printed on the formal PDF header
  proposalIntro:
    "Non-consumable capital tools, fabrication equipment, measurement instruments, and competition pit gear requested to build and sustain our student-led FIRST Robotics Competition workshop. Every item supports hands-on student engineering across multiple seasons.",

  // Path to the JSON catalog file (fetched over HTTP; falls back to embedded sample if opened via file://)
  catalogUrl: "./data/sample-catalog.json"
};
