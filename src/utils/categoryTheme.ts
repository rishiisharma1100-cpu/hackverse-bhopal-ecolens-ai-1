import { Leaf, Recycle, Trash2, Truck, Zap, type LucideIcon } from "lucide-react";
import type { DisposalCategory } from "../types/waste";

export interface CategoryTheme {
  label: string;
  Icon: LucideIcon;
  /** Solid-ish badge used in result headers and history cards. */
  badge: string;
  /** Soft icon tile. */
  iconTile: string;
  /** Accent text color. */
  text: string;
  /** Confidence bar fill. */
  bar: string;
  /** Ambient glow blob behind the result header. */
  glow: string;
}

const THEMES: Record<DisposalCategory, CategoryTheme> = {
  Recycle: {
    label: "Recycle",
    Icon: Recycle,
    badge: "bg-blue-500/15 text-blue-300 ring-blue-400/30",
    iconTile: "bg-blue-500/15 text-blue-300 ring-blue-400/25",
    text: "text-blue-300",
    bar: "bg-blue-400",
    glow: "bg-blue-500/20",
  },
  Compost: {
    label: "Compost",
    Icon: Leaf,
    badge: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30",
    iconTile: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/25",
    text: "text-emerald-300",
    bar: "bg-emerald-400",
    glow: "bg-emerald-500/20",
  },
  "Landfill / Trash": {
    label: "Landfill / Trash",
    Icon: Trash2,
    badge: "bg-slate-500/15 text-slate-300 ring-slate-400/30",
    iconTile: "bg-slate-500/15 text-slate-300 ring-slate-400/25",
    text: "text-slate-300",
    bar: "bg-slate-400",
    glow: "bg-slate-500/15",
  },
  "E-Waste / Hazardous": {
    label: "E-Waste / Hazardous",
    Icon: Zap,
    badge: "bg-amber-500/15 text-amber-300 ring-amber-400/30",
    iconTile: "bg-amber-500/15 text-amber-300 ring-amber-400/25",
    text: "text-amber-300",
    bar: "bg-amber-400",
    glow: "bg-amber-500/20",
  },
  "Special Drop-Off": {
    label: "Special Drop-Off",
    Icon: Truck,
    badge: "bg-orange-500/15 text-orange-300 ring-orange-400/30",
    iconTile: "bg-orange-500/15 text-orange-300 ring-orange-400/25",
    text: "text-orange-300",
    bar: "bg-orange-400",
    glow: "bg-orange-500/20",
  },
};

export function getCategoryTheme(category: DisposalCategory): CategoryTheme {
  return THEMES[category] ?? THEMES["Landfill / Trash"];
}
