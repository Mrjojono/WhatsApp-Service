/** Entrees de navigation du dashboard (ordre = raccourcis Ctrl+1..9). */
import {

  Building2,
  Contact,
  Gauge,
  Inbox,
  Key,
  LayoutDashboard,
  MessageSquare,
  ScrollText,
  Settings,
  Smartphone,
  Webhook,
} from "lucide-svelte"

export interface NavItem {
  href: string
  label: string
  icon: any
  adminOnly?: boolean
}

const ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Vue d'ensemble", icon: LayoutDashboard },
  { href: "/sessions", label: "Sessions", icon: Smartphone },
  { href: "/inbox", label: "Conversations", icon: Inbox },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/contacts", label: "Contacts", icon: Contact },
  { href: "/webhooks", label: "Webhooks", icon: Webhook },
  { href: "/api-keys", label: "Clés API", icon: Key },
  { href: "/usage", label: "Consommation", icon: Gauge },
  { href: "/audit", label: "Journal d'audit", icon: ScrollText },
  { href: "/tenants", label: "Tenants", icon: Building2, adminOnly: true },
  { href: "/settings", label: "Paramètres", icon: Settings },
]

export const navItems = (isAdmin: boolean) => ITEMS.filter((i) => !i.adminOnly || isAdmin)

/** Pages accessibles sans connexion */
export const isPublicPath = (path: string) => path === "/" || path.startsWith("/docs")

