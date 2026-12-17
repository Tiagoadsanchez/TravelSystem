import {
  Bell,
  Contact,
  House,
  ListChecks,
  Map,
  MapPin,
  StickyNote,
  Tag,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  // rutas extra que también marcan este ítem como activo (ej: el detalle de un viaje)
  matchPrefixes?: string[];
}

export interface NavGroup {
  title?: string;
  items: NavItem[];
}

// Para agregar un módulo nuevo, sumá una línea acá.
export const NAV_GROUPS: NavGroup[] = [
  {
    items: [{ href: "/", label: "Inicio", icon: House }],
  },
  {
    title: "Día a día",
    items: [
      { href: "/notas", label: "Notas", icon: StickyNote },
      { href: "/recordatorios", label: "Recordatorios", icon: Bell },
      { href: "/listas", label: "Listas", icon: ListChecks },
      { href: "/lugares", label: "Lugares", icon: MapPin },
      { href: "/contactos", label: "Contactos", icon: Contact },
    ],
  },
  {
    title: "Viajes",
    items: [
      {
        href: "/viajes",
        label: "Mis viajes",
        icon: Map,
        matchPrefixes: ["/viaje/"],
      },
      { href: "/gastos", label: "Gastos", icon: Wallet },
      { href: "/viajeros", label: "Viajeros", icon: Users },
      { href: "/categorias", label: "Categorías", icon: Tag },
    ],
  },
];

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.href === "/") return pathname === "/";
  if (pathname === item.href || pathname.startsWith(item.href + "/")) return true;
  return (item.matchPrefixes ?? []).some((prefix) => pathname.startsWith(prefix));
}
