import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTwitterAccountSchema, insertGameSaveSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Twitter Account Routes
  app.post('/api/twitter-account', async (req, res) => {
    try {
      const data = insertTwitterAccountSchema.parse(req.body);
      
      // Check if account already exists
      const existingAccount = await storage.getTwitterAccount(data.twitterHandle);
      if (existingAccount) {
        return res.json(existingAccount);
      }
      
      // Create new account
      const account = await storage.createTwitterAccount(data);
      res.json(account);
    } catch (error) {
      console.error("Error creating Twitter account:", error);
      res.status(500).json({ message: "Failed to create Twitter account" });
    }
  });

  app.get('/api/twitter-account/:handle', async (req, res) => {
    try {
      const { handle } = req.params;
      const account = await storage.getTwitterAccount(handle);
      
      if (!account) {
        return res.status(404).json({ message: "Twitter account not found" });
      }
      
      res.json(account);
    } catch (error) {
      console.error("Error fetching Twitter account:", error);
      res.status(500).json({ message: "Failed to fetch Twitter account" });
    }
  });

  // Game Save Routes
  app.post('/api/game-save', async (req, res) => {
    try {
      const data = insertGameSaveSchema.parse(req.body);
      
      // Check if save already exists for this Twitter account
      const existingSave = await storage.loadGame(data.twitterAccountId!);
      
      if (existingSave) {
        // Update existing save
        const updatedSave = await storage.updateGameSave(data.twitterAccountId!, data.gameData!);
        res.json(updatedSave);
      } else {
        // Create new save
        const gameSave = await storage.saveGame(data);
        res.json(gameSave);
      }
    } catch (error) {
      console.error("Error saving game:", error);
      res.status(500).json({ message: "Failed to save game" });
    }
  });

  app.get('/api/game-save/:twitterAccountId', async (req, res) => {
    try {
      const { twitterAccountId } = req.params;
      const gameSave = await storage.loadGame(twitterAccountId);
      
      if (!gameSave) {
        return res.status(404).json({ message: "Game save not found" });
      }
      
      res.json(gameSave);
    } catch (error) {
      console.error("Error loading game:", error);
      res.status(500).json({ message: "Failed to load game" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
