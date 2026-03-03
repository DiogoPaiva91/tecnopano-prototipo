import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./replitAuth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up Replit SSO authentication routes:
  //   GET /api/login      → redirect to Replit OIDC
  //   GET /api/callback   → OIDC callback, creates session
  //   GET /api/logout     → destroy session, redirect to /login
  //   GET /api/auth/user  → return current authenticated user (JSON)
  //   POST /api/mock-login → dev-only fallback when REPL_ID is absent
  await setupAuth(app);

  // Additional application routes can be added here, prefixed with /api
  // Use storage to perform CRUD operations:
  //   e.g. storage.upsertUser(user) or storage.getUserByUsername(username)

  return httpServer;
}
