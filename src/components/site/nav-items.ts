export interface NavItem {
  href: string;
  label: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export type NavEntry = NavItem | NavGroup;

export function isGroup(entry: NavEntry): entry is NavGroup {
  return "items" in entry;
}

export const COMPANY_NAV: NavItem[] = [
  { href: "/about", label: "About", description: "Who we are, why we exist, how we're organised" },
  { href: "/journey", label: "Journey", description: "Milestones, in order" },
];

export const PRIMARY_NAV: NavEntry[] = [
  { href: "/services", label: "Services" },
  { href: "/products", label: "Products" },
  { href: "/partnerships", label: "Partnerships" },
  { href: "/team", label: "Team" },
  { label: "Company", items: COMPANY_NAV },
];

export const FOOTER_NAV: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Services",
    items: [
      { href: "/services/koc-marketing", label: "KOC marketing" },
      { href: "/services/kol-marketing", label: "KOL marketing" },
      { href: "/services/token-launch-marketing", label: "Token launches" },
      { href: "/services/web3-consulting", label: "Web3 consultancy" },
      { href: "/services/digital-marketing", label: "Digital marketing" },
      { href: "/services/community-management", label: "Community" },
      { href: "/services/blockchain-development", label: "Blockchain dev" },
      { href: "/services/chrome-extension-development", label: "Chrome extensions" },
    ],
  },
  {
    title: "Work",
    items: [
      { href: "/services", label: "Services" },
      { href: "/products", label: "Products" },
      { href: "/projects", label: "Projects" },
      { href: "/partnerships", label: "Partnerships" },
      { href: "/insights", label: "Insights" },
    ],
  },
  {
    title: "Company",
    items: [
      { href: "/about", label: "About" },
      { href: "/team", label: "Team" },
      { href: "/journey", label: "Journey" },
      { href: "/press", label: "Press" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    items: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Use" },
    ],
  },
];
