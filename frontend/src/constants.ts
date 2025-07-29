import type { CANCELLED } from "dns";
import { Landing, Chat, FindGame, HostGame, Profile, HostDetails } from "./page";

export const routes = {
  landing: {
    path: "/",
    Element: Landing,
    label: "Home",
  },
  findGame: {
    path: "/find-game",
    Element: FindGame,
    label: "Find",
  },
  hostGame: {
    path: "/host-game",
    Element: HostGame,
    label: "Host",
  },
  chat: {
    path: "/chat",
    Element: Chat,
    label: "Chat",
  },
  profile: {
    path: "/profile",
    Element: Profile,
  },
  hostDetails: {
    path: "/host-details",
    Element: HostDetails,
  }
};

export const navigationItems = [
  {
    label: "Find",
    href: routes.findGame.path,
  },
  {
    label: "Host",
    href: routes.hostGame.path,
  },
  {
    label: "Chat",
    href: routes.chat.path,
  },
];

export const authenticationItems = [
  {
    label: "Sign In",
    href: routes.landing.path,
    variant: "outline" as const,
  },
  {
    label: "Sign Up",
    href: routes.landing.path,
    variant: "default" as const,
  },
];

export const API_BASE_URL = "/api";

export const headerHeight = "60px";

const SPORT_COLORS: Record<string, string> = {
  Soccer: "bg-[var(--soccer)] text-white",
  Tennis: "bg-[var(--tennis)] text-white",
  Basketball: "bg-[var(--basketball)] text-white",
  "Table tennis": "bg-green-500 text-white",
  Running: "bg-blue-500 text-white",
  Badminton: "bg-yellow-500 text-white",
  Cycling: "bg-purple-500 text-white",
  Rugby: "bg-red-600 text-white",
  Padel: "bg-teal-500 text-white",
  Frisbee: "bg-orange-500 text-white",
  Volleyball: "bg-pink-500 text-white",
  Golf: "bg-emerald-600 text-white",
};

const STATUS_COLORS: Record<string, string> = {
  COMPLETED: "bg-gray-300 text-gray-800",
  UPCOMING: "bg-primary text-white",
  CANCELLED: "bg-red-500 text-white",
};

export const getSportColor = (sport: string): string => {
  return SPORT_COLORS[sport] || "bg-gray-500 text-white";
};

export const getAllSportColors = (): Record<string, string> => {
  return { ...SPORT_COLORS };
};

export const getStatusColor = (status: string): string => {
  return STATUS_COLORS[status] || "bg-gray-300 text-gray-800";
};
