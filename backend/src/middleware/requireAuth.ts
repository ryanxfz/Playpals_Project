//isAuthenticated middleware
import { kindeClient } from "../kinde";
import { createSessionManager } from "../kinde";
import { Request, Response, NextFunction } from "express";
import session from "express-session";

// Extend SessionData to include 'returnTo'
declare module "express-session" {
  interface SessionData {
    returnTo?: string;
  }
}
// from kinde docs
//const isAuthenticated = await kindeClient.isAuthenticated(sessionManager); // Boolean: true or false

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const sessionManager = createSessionManager(req);
  const isAuthenticated = await kindeClient.isAuthenticated(sessionManager);
  console.log("Session user info:", req.session);

  if (!isAuthenticated) {
    console.log('Redirecting to login');
    res.redirect("/login"); // ✅ If not authenticated, redirect to login
    return;
  }

  next(); // ✅ If authenticated, continue to the route
};