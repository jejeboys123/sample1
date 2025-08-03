import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Twitter accounts table for game saves
export const twitterAccounts = pgTable("twitter_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  twitterHandle: text("twitter_handle").notNull().unique(),
  displayName: text("display_name"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Game save schema linked to Twitter accounts
export const gameSaves = pgTable("game_saves", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  twitterAccountId: varchar("twitter_account_id").references(() => twitterAccounts.id),
  gameData: text("game_data").notNull(), // JSON string
  lastSaved: timestamp("last_saved").defaultNow(),
});

export const insertTwitterAccountSchema = createInsertSchema(twitterAccounts).pick({
  twitterHandle: true,
  displayName: true,
});

export const insertGameSaveSchema = createInsertSchema(gameSaves).pick({
  twitterAccountId: true,
  gameData: true,
});

export type InsertTwitterAccount = z.infer<typeof insertTwitterAccountSchema>;
export type TwitterAccount = typeof twitterAccounts.$inferSelect;
export type GameSave = typeof gameSaves.$inferSelect;
export type InsertGameSave = z.infer<typeof insertGameSaveSchema>;

// Game state types
export interface GameState {
  score: number;
  clickValue: number;
  cps: number;
  level: number;
  totalClicks: number;
  totalEarned: number;
  startTime: number;
  upgrades: {
    cursor: number;
    grandma: number;
    factory: number;
  };
  clickUpgrades: {
    doubleClick: boolean;
    goldenTouch: boolean;
  };
  achievements: string[];
}

export interface UpgradeType {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  income: number;
  icon: string;
  color: string;
}

export interface ClickUpgradeType {
  id: string;
  name: string;
  description: string;
  cost: number;
  multiplier: number;
  icon: string;
  color: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  condition: (state: GameState) => boolean;
}
