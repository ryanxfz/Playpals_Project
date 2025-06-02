import {createKindeServerClient, GrantType} from "@kinde-oss/kinde-typescript-sdk";
import { SessionManager } from "@kinde-oss/kinde-typescript-sdk";
import { Request } from "express";

export const kindeClient = createKindeServerClient(GrantType.AUTHORIZATION_CODE, {
  authDomain: process.env.KINDE_AUTH_DOMAIN || "" ,
  clientId: process.env.KINDE_CLIENT_ID || "",
  clientSecret: process.env.KINDE_CLIENT_SECRET || "",
  redirectURL: "http://localhost:3000/callback",
  logoutRedirectURL: "http://localhost:3000/logged-out"
});
export const kindeApiClient = createKindeServerClient(GrantType.CLIENT_CREDENTIALS, {
  authDomain: process.env.KINDE_AUTH_DOMAIN || "" ,
  clientId: process.env.KINDE_CLIENT_ID || "",
  clientSecret: process.env.KINDE_CLIENT_SECRET || "",
  logoutRedirectURL: "http://localhost:3000"
});

export function createSessionManager(req: Request): SessionManager {
  return {
    async getSessionItem(key: string) {
      return (req.session as any)[key]; // Type assertion
    },
    async setSessionItem(key: string, value: unknown) {
      (req.session as any)[key] = value; // Type assertion
    },
    async removeSessionItem(key: string) {
      delete (req.session as any)[key]; // Type assertion
    },
    async destroySession() {
      req.session.destroy(() => {});
    }
  };
}