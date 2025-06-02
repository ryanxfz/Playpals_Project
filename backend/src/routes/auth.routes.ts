import express, { Request, Response } from "express";
import { kindeClient } from "../kinde";
import { createSessionManager } from "../kinde";
import { Router } from 'express';
import {requireAuth} from "../middleware/requireAuth";

const router = Router();

// create session manager required
// Kinde Login, Logout, and Register Routes
router.get("/login", async (req: Request, res: Response) =>{
 const sessionManager = createSessionManager(req);
 const loginUrl = await kindeClient.login(sessionManager);
 console.log(req.session)
  return res.redirect(loginUrl.toString());
});
router.get("/register", async (req: Request, res: Response) =>{
  const sessionManager = createSessionManager(req);
  const registerUrl = await kindeClient.register(sessionManager);
  return res.redirect(registerUrl.toString());
});
router.get("/logout", async (req, res) => {
  const sessionManager = createSessionManager(req);
  const logoutUrl = await kindeClient.logout(sessionManager);
  return res.redirect(logoutUrl.toString());
});
router.get("/callback", async (req, res) => {
  const sessionManager = createSessionManager(req);
  const url = new URL(`${req.protocol}://${req.get("host")}${req.url}`);
  await kindeClient.handleRedirectToApp(sessionManager, url);

  const profile = await kindeClient.getUserProfile(sessionManager);
  //store user profile in database through this route
  console.log("user profile", profile);
  return res.redirect("/");
});
//temporary route to check if user is logged in
router.get("/logged-out", (req: Request, res: Response) => {
  res.send("logged out");
});
// Temporary route to check requireAuth middleware
router.get("/check-auth", requireAuth, (req: Request, res:Response) =>{
  res.send("welcome back, you are authenticated!");
});
export default router;
