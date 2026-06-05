export type PortfolioItem = {
  id: string;
  title: string;
  icon: string;
  /** Optional filename inside `public/assets/institutions_icons/` (e.g. `walden.png`). */
  institutionIcon?: string;
  description: string;
  shortDescription: string;
  image: string;
  institution: string;
  role: string;
  type: string;
  tags: string[];
  learnMoreUrl: string;
  openUrl: string;
};
