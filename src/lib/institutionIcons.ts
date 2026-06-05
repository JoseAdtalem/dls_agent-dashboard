const BASE = "/assets/institutions_icons";

/** PNG filenames in public/assets/institutions_icons (used by admin dropdown). */
export const INSTITUTION_ICON_FILES = [
  "AUC.png",
  "Covista.png",
  "cdx.png",
  "chamberlain.png",
  "dls.png",
  "ross_med.png",
  "ross_vet.png",
  "walden.png"
] as const;

const INSTITUTION_TO_FILE: Record<string, string> = {
  "Walden University": "walden.png",
  "Chamberlain University": "chamberlain.png",
  "ROSS Med University (RUSM)": "ross_med.png",
  "ROSS Vet University (RUSVM)": "ross_vet.png",
  "American University (AUC)": "AUC.png",
  Covista: "Covista.png",
  CDX: "cdx.png",
  DLS: "dls.png"
};

/** Institution names with icon auto-mapping (admin dropdown). */
export const KNOWN_INSTITUTIONS = Object.keys(INSTITUTION_TO_FILE).sort((a, b) =>
  a.localeCompare(b)
);

export function getInstitutionIconSrc(institution: string, institutionIcon?: string): string {
  const file =
    institutionIcon?.trim() ||
    INSTITUTION_TO_FILE[institution] ||
    "default.png";
  return `${BASE}/${file}`;
}
