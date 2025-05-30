import express, { Request, Response } from "express";
import { getDb } from "./db/connection";
import { kindeClient } from "./kinde";
import { createSessionManager } from "./kinde";
import session from "express-session";
import { requireAuth } from "./middleware/requireAuth";

const app = express();
const PORT: number = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware to handle sessions
app.use(session({
  secret: process.env.SESSION_SECRET || "", // use a strong secret in real apps
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false,
    sameSite: 'lax',
    httpOnly: true,
   } // set to true if using HTTPS
}));

//middleware to check if user is authenticated

app.get("/", (req: Request, res: Response) => {
  res.send("Backend is running!");
});

// create session manager required
// Kinde Login, Logout, and Register Routes
app.get("/login", async (req: Request, res: Response) =>{
 const sessionManager = createSessionManager(req);
 const loginUrl = await kindeClient.login(sessionManager);
  return res.redirect(loginUrl.toString());
});
app.get("/register", async (req: Request, res: Response) =>{
  const sessionManager = createSessionManager(req);
  const registerUrl = await kindeClient.register(sessionManager);
  return res.redirect(registerUrl.toString());
});
app.get("/logout", async (req, res) => {
  const sessionManager = createSessionManager(req);
  const logoutUrl = await kindeClient.logout(sessionManager);
  return res.redirect(logoutUrl.toString());
});
app.get("/callback", async (req, res) => {
  const sessionManager = createSessionManager(req);
  const url = new URL(`${req.protocol}://${req.get("host")}${req.url}`);
  await kindeClient.handleRedirectToApp(sessionManager, url);

  return res.redirect("/");
});

//temporary route to check if user is logged in
app.get("/logged-out", (req: Request, res: Response) => {
  res.send("logged out");
});

// Temporary route to check requireAuth middleware
app.get("/check-auth", requireAuth, (req: Request, res:Response) =>{
  res.send("welcome back, you are authenticated!");
});



// Test MongoDB connection
app.get("/db-test", async (req: Request, res: Response) => {
  try {
    const db = await getDb("admin");
    
    await db.command({ ping: 1 });
    
    res.json({ 
      success: true,
      message: "MongoDB connection successful!" 
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to connect to MongoDB",
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
