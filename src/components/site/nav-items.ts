export interface NavItem {
  href: string;
  label: string;
}

/** The menu at the top of every page. "Contact" is the button beside it. */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/services", label: "Services" },
  { href: "/products", label: "Products" },
  { href: "/partnerships", label: "Partnerships" },
  { href: "/team", label: "Team" },
  { href: "/journey", label: "Journey" },
  { href: "/about", label: "About" },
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
