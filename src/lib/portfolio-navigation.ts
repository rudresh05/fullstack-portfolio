import { NAV_LINKS } from "@/constants";

export type PortfolioNavLink = { label: string; href: string };

export const headerDestinations = NAV_LINKS.filter(link => link.href !== "#home" && link.href !== "#contact");

export function headerDestination(link: PortfolioNavLink) {
  return link.href === "#home" && link.label.trim().toLowerCase() === "about" ? "#about" : link.href;
}

export function visibleHeaderLinks(links?: readonly PortfolioNavLink[] | null) {
  const destinations = new Set<string>(headerDestinations.map(link => link.href));
  return (links ?? NAV_LINKS).flatMap(link => {
    const href = headerDestination(link);
    return destinations.has(href) && link.label.trim() ? [{ ...link, href }] : [];
  });
}

export function isPublicProfileUrl(href: string) {
  if (!/^https?:\/\//i.test(href)) return false;
  return URL.canParse(href);
}
