import { type User, type InsertUser } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  upsertUser(user: InsertUser): Promise<User>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      id,
      username: insertUser.username,
      password: insertUser.password ?? "",
      email: insertUser.email ?? null,
      firstName: insertUser.firstName ?? null,
      lastName: insertUser.lastName ?? null,
      profileImageUrl: insertUser.profileImageUrl ?? null,
    };
    this.users.set(id, user);
    return user;
  }

  async upsertUser(insertUser: InsertUser): Promise<User> {
    const existing = await this.getUserByUsername(insertUser.username);
    if (existing) {
      // Update fields from SSO provider
      const updated: User = {
        ...existing,
        email: insertUser.email ?? existing.email,
        firstName: insertUser.firstName ?? existing.firstName,
        lastName: insertUser.lastName ?? existing.lastName,
        profileImageUrl: insertUser.profileImageUrl ?? existing.profileImageUrl,
      };
      this.users.set(existing.id, updated);
      return updated;
    }
    return this.createUser(insertUser);
  }
}

export const storage = new MemStorage();
