import { BookOpen, Compass, House, SquareCode, type LucideIcon } from "lucide-react";

export interface NavItem {
  to: "/home" | "/explore" | "/workspace" | "/records";
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: "/home", label: "홈", icon: House },
  { to: "/explore", label: "탐색", icon: Compass },
  { to: "/workspace", label: "작업 공간", icon: SquareCode },
  { to: "/records", label: "기록", icon: BookOpen },
];
