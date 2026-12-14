// The Goozz Icons the site's navigation draws, by the names site-nav.ts uses. Decorative: each sits beside a visible
// label, so it renders unlabelled (aria-hidden, which @goozz-ui/icons does by itself) with its tint on.
import {
  Activity, Bell, Camera, Coin, Columns3, Compass, Download, Droplet, FileText, Gamepad2, Globe, Grid3x3, InventoryBag,
  LayoutDashboard, List, Map, MessageCircle, Monitor, PanelLeft, Palette, Pencil, Play, QuestScroll, SkillNode,
  SlidersHorizontal, Sparkle, Sparkles, Sprout, Table, Terminal, Trophy, Users, Volume2, Wrench, Zap,
  type GoozzIcon,
} from "@goozz-ui/icons";

const ICONS: Record<string, GoozzIcon> = {
  Activity, Bell, Camera, Coin, Columns3, Compass, Download, Droplet, FileText, Gamepad2, Globe, Grid3x3, InventoryBag,
  LayoutDashboard, List, Map, MessageCircle, Monitor, PanelLeft, Palette, Pencil, Play, QuestScroll, SkillNode,
  SlidersHorizontal, Sparkle, Sparkles, Sprout, Table, Terminal, Trophy, Users, Volume2, Wrench, Zap,
};

export function NavIcon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const Icon = ICONS[name] ?? Sparkle;
  return <Icon size={size} className={className ? `site-nav-icon ${className}` : "site-nav-icon"} aria-hidden />;
}
