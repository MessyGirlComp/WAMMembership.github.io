/**
 * ACCESS DATABASE – Memberships & Mystery Codes
 * =============================================
 * Separate file for logins and one-time codes.
 * 
 * All memberships and mystery codes in this file
 * are valid only until the end of the current month
 * (2026-12-31). After that date they stop working.
 * 
 * Update this file at the start of each new month
 * with fresh credentials and codes.
 * 
 * Include this file BEFORE videos-db.js in your HTML:
 *   <script src="access-db.js"></script>
 *   <script src="videos-db.js"></script>
 *   <script src="app.js"></script>
 */

/* ---------- GLOBAL EXPIRY (end of month) ---------- */
const ACCESS_EXPIRES = "2026-12-31";   // Change this every month

/* ---------- MEMBER LOGINS ---------- */
// Admin account unlocks EVERYTHING (monthly + mystery) without needing a code.
const MEMBERS = [
  { user: "admin", pass: "VaultAdmin#2026!", expires: ACCESS_EXPIRES, admin: true },

  // Regular members (monthly only)
  { user: "member01", pass: "Vault#M01xK9", expires: ACCESS_EXPIRES },
  { user: "member02", pass: "Vault#M02pL4", expires: ACCESS_EXPIRES },
  { user: "member03", pass: "Vault#M03qR7", expires: ACCESS_EXPIRES },
  { user: "member04", pass: "Vault#M04sT2", expires: ACCESS_EXPIRES },
  { user: "member05", pass: "Vault#M05uV8", expires: ACCESS_EXPIRES },
  { user: "member06", pass: "Vault#M06wX3", expires: ACCESS_EXPIRES },
  { user: "member07", pass: "Vault#M07yZ5", expires: ACCESS_EXPIRES },
  { user: "member08", pass: "Vault#M08aB1", expires: ACCESS_EXPIRES },
  { user: "member09", pass: "Vault#M09cD6", expires: ACCESS_EXPIRES },
  { user: "member10", pass: "Vault#M10eF9", expires: ACCESS_EXPIRES },
  { user: "member11", pass: "Vault#M11gH2", expires: ACCESS_EXPIRES },
  { user: "member12", pass: "Vault#M12iJ4", expires: ACCESS_EXPIRES },
  { user: "member13", pass: "Vault#M13kL7", expires: ACCESS_EXPIRES },
  { user: "member14", pass: "Vault#M14mN3", expires: ACCESS_EXPIRES },
  { user: "member15", pass: "Vault#M15oP8", expires: ACCESS_EXPIRES },
  { user: "member16", pass: "Vault#M16qR1", expires: ACCESS_EXPIRES },
  { user: "member17", pass: "Vault#M17sT5", expires: ACCESS_EXPIRES },
  { user: "member18", pass: "Vault#M18uV9", expires: ACCESS_EXPIRES },
  { user: "member19", pass: "Vault#M19wX2", expires: ACCESS_EXPIRES },
  { user: "member20", pass: "Vault#M20yZ6", expires: ACCESS_EXPIRES },
  { user: "member21", pass: "Vault#M21aB4", expires: ACCESS_EXPIRES },
  { user: "member22", pass: "Vault#M22cD8", expires: ACCESS_EXPIRES },
  { user: "member23", pass: "Vault#M23eF1", expires: ACCESS_EXPIRES },
  { user: "member24", pass: "Vault#M24gH5", expires: ACCESS_EXPIRES },
  { user: "member25", pass: "Vault#M25iJ9", expires: ACCESS_EXPIRES }
];

/* ---------- 25 ONE-TIME MYSTERY CODES ---------- */
// These become invalid after ACCESS_EXPIRES or after being used once.
const CODES = [
  "MYST-7K9P2X",
  "MYST-4X2L8Q",
  "MYST-Q8R3M1",
  "MYST-B6T9V4",
  "MYST-N2W5Y7",
  "MYST-H3J1K8",
  "MYST-P5L9R2",
  "MYST-C7M4S6",
  "MYST-F1D8A3",
  "MYST-Z9E2G5",
  "VAULT-A1B2C3",
  "VAULT-D4E5F6",
  "VAULT-G7H8I9",
  "VAULT-J1K2L3",
  "VAULT-M4N5O6",
  "VAULT-P7Q8R9",
  "VAULT-S1T2U3",
  "VAULT-V4W5X6",
  "VAULT-Y7Z8A9",
  "VAULT-B2C3D4",
  "BOX-9X8W7V",
  "BOX-6U5T4S",
  "BOX-3R2Q1P",
  "BOX-0N9M8L",
  "BOX-7K6J5H"
];
