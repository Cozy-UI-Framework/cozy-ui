import { Activity, Camera, ChevronLeft, ChevronRight, Chest, Code, Coin, Compass, Droplet, FileText, Gamepad2, Globe, InventoryBag, Map as MapIcon, Menu, Palette, Pause, Pencil, Play, QuestScroll, Search, Sparkles, Sprout, Terminal, Trophy, Volume2, Wrench, type GoozzIcon } from "@goozz-ui/icons";

/** Icons the store's data names (inventory.ts), by their @goozz-ui/icons name. */
export const ICONS: Record<string, GoozzIcon> = {
  Activity, Camera, Code, Coin, Droplet, FileText, Gamepad2, Globe, InventoryBag, Map: MapIcon, Palette, Pencil, Play, QuestScroll, Sparkles, Sprout, Terminal, Volume2, Wrench,
};
export const iconFor = (name: string): GoozzIcon => ICONS[name] ?? Sparkles;
export { ChevronLeft, ChevronRight, Chest, Compass, Menu, Pause, Play, Search, Trophy };
