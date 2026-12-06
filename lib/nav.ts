import type { LucideIcon } from "lucide-react";
import {
  Film,
  LayoutDashboard,
  TrendingUp,
  Lightbulb,
  Microscope,
  FileText,
  Mic,
  Boxes,
  Clapperboard,
  ListVideo,
  Library,
  BarChart3,
  Settings,
  ScrollText,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard/overview", label: "Genel Bakış", icon: LayoutDashboard },
  { href: "/dashboard/trends", label: "Trend Keşfi", icon: TrendingUp },
  { href: "/dashboard/production", label: "Proje Üretimi", icon: Film },
  { href: "/dashboard/concepts", label: "Video Konseptleri", icon: Lightbulb },
  { href: "/dashboard/research", label: "Araştırma Stüdyosu", icon: Microscope },
  { href: "/dashboard/scripts", label: "Senaryo Stüdyosu", icon: FileText },
  { href: "/dashboard/voice", label: "Ses Stüdyosu", icon: Mic },
  { href: "/dashboard/scenes", label: "Sahne Stüdyosu", icon: Boxes },
  { href: "/dashboard/editor", label: "Video Editörü", icon: Clapperboard },
  { href: "/dashboard/renders", label: "Render Kuyruğu", icon: ListVideo },
  { href: "/dashboard/library", label: "Video Kütüphanesi", icon: Library },
  { href: "/dashboard/analytics", label: "Analitik", icon: BarChart3 },
  { href: "/dashboard/settings", label: "API Ayarları", icon: Settings },
  { href: "/dashboard/logs", label: "Sistem Günlükleri", icon: ScrollText },
];
