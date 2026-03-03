import * as openidClient from "openid-client";
import { Express, Request, Response, NextFunction } from "express";
import { storage } from "./storage";

// Extend express-session with our custom fields
declare module "express-session" {
  interface SessionData {
    codeVerifier?: string;
    state?: string;
    userId?: string;
  }
}

let oidcConfig: openidClient.Configuration;

function getCallbackUrl(): string {
  const domain = process.env.REPLIT_DOMAINS?.split(",")[0];
  if (domain) {
    return `https://${domain}/api/callback`;
  }
  // Fallback for local development
  const port = process.env.PORT || "5000";
  return `http://localhost:${port}/api/callback`;
}

export async function setupAuth(app: Express): Promise<void> {
  const issuerUrl = process.env.ISSUER_URL || "https://replit.com/oidc";
  const clientId = process.env.REPL_ID;

  if (!clientId) {
    console.warn(
      "[auth] REPL_ID not set – Replit SSO disabled. Using mock auth fallback."
    );
    setupMockAuthRoutes(app);
    return;
  }

  try {
    oidcConfig = await openidClient.discovery(
      new URL(issuerUrl),
      clientId,
      undefined,
      undefined,
      // Allow insecure requests only in development
      process.env.NODE_ENV !== "production"
        ? { execute: [openidClient.allowInsecureRequests] }
        : undefined
    );
    console.log("[auth] Replit OIDC discovered successfully");
  } catch (err) {
    console.error("[auth] Failed to discover OIDC config:", err);
    console.warn("[auth] Falling back to mock auth.");
    setupMockAuthRoutes(app);
    return;
  }

  const callbackUrl = getCallbackUrl();

  // Redirect to Replit login
  app.get("/api/login", async (req: Request, res: Response) => {
    const codeVerifier = openidClient.randomPKCECodeVerifier();
    const codeChallenge =
      await openidClient.calculatePKCECodeChallenge(codeVerifier);
    const state = openidClient.randomState();

    req.session.codeVerifier = codeVerifier;
    req.session.state = state;

    const redirectUrl = openidClient.buildAuthorizationUrl(oidcConfig, {
      scope: "openid profile email",
      redirect_uri: callbackUrl,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      state,
    });

    res.redirect(redirectUrl.href);
  });

  // OIDC callback handler
  app.get("/api/callback", async (req: Request, res: Response) => {
    try {
      const codeVerifier = req.session.codeVerifier;
      const expectedState = req.session.state;

      const currentUrl = new URL(req.url, callbackUrl);
      const tokens = await openidClient.authorizationCodeGrant(
        oidcConfig,
        currentUrl,
        {
          pkceCodeVerifier: codeVerifier,
          expectedState,
        }
      );

      const claims = tokens.claims();
      if (!claims?.sub) {
        throw new Error("No subject claim in token");
      }

      // Upsert user from Replit profile
      const user = await storage.upsertUser({
        username: claims.sub,
        password: "",
        email: (claims.email as string) || undefined,
        firstName: (claims.given_name as string) || undefined,
        lastName: (claims.family_name as string) || undefined,
        profileImageUrl: (claims.picture as string) || undefined,
      });

      req.session.userId = user.id;
      delete req.session.codeVerifier;
      delete req.session.state;

      res.redirect("/");
    } catch (err) {
      console.error("[auth] Callback error:", err);
      res.redirect("/login?error=auth_failed");
    }
  });

  // Logout
  app.get("/api/logout", (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.redirect("/login");
    });
  });

  // Current user endpoint
  app.get("/api/auth/user", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      req.session.destroy(() => {});
      return res.status(401).json({ message: "User not found" });
    }
    // Never return password
    const { password: _pw, ...safeUser } = user;
    res.json(safeUser);
  });
}

// Middleware to protect API routes
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
}

// Mock auth fallback for environments without Replit SSO
function setupMockAuthRoutes(app: Express) {
  app.get("/api/login", (_req: Request, res: Response) => {
    res.redirect("/login");
  });

  app.get("/api/logout", (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.redirect("/login");
    });
  });

  app.get("/api/auth/user", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    const { password: _pw, ...safeUser } = user;
    res.json(safeUser);
  });

  // Mock login endpoint for development
  app.post("/api/mock-login", async (req: Request, res: Response) => {
    const { username, password } = req.body;
    if (username === "admin" && password === "admin") {
      let user = await storage.getUserByUsername("admin");
      if (!user) {
        user = await storage.createUser({
          username: "admin",
          password: "admin",
          firstName: "Administrador",
          email: "admin@tecnopano.com",
        });
      }
      req.session.userId = user.id;
      const { password: _pw, ...safeUser } = user;
      return res.json(safeUser);
    }
    res.status(401).json({ message: "Credenciais inválidas" });
  });
}
