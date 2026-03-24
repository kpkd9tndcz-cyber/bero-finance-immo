import type { NavItem } from "@/lib/types";

export const navigationItems: NavItem[] = [
  { href: "/", label: "Dashboard", shortLabel: "Accueil" },
  { href: "/executif", label: "Dashboard executif", shortLabel: "Executif" },
  { href: "/budget", label: "Budget", shortLabel: "Budget" },
  { href: "/budget-resume", label: "Resume budget", shortLabel: "Resume" },
  { href: "/valeur-nette", label: "Valeur nette", shortLabel: "Actifs" },
  { href: "/parametres", label: "Parametres", shortLabel: "Reglages" },
  { href: "/residences", label: "Residences", shortLabel: "Biens" },
  { href: "/immeuble", label: "Immeuble", shortLabel: "Immeuble" },
  { href: "/construction", label: "Construction", shortLabel: "Constr." },
  { href: "/placements", label: "Placements", shortLabel: "Plac." },
  { href: "/credit", label: "Credit", shortLabel: "Credit" },
  { href: "/scenarios", label: "Scenarios", shortLabel: "Scenarios" },
];
