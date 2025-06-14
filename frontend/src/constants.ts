import { Landing, Chat, FindGame, HostGame, Profile } from "./page";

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
  // {
  //   label: "Profile",
  //   href: routes.profile.path,
  // },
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
