// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/storage.ts
var MemStorage = class {
  twitterAccounts = /* @__PURE__ */ new Map();
  gameSaves = /* @__PURE__ */ new Map();
  generateId() {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
  async getTwitterAccount(handle) {
    return Array.from(this.twitterAccounts.values()).find(
      (account) => account.twitterHandle === handle
    );
  }
  async createTwitterAccount(account) {
    const id = this.generateId();
    const newAccount = {
      id,
      twitterHandle: account.twitterHandle,
      displayName: account.displayName || null,
      createdAt: /* @__PURE__ */ new Date()
    };
    this.twitterAccounts.set(id, newAccount);
    return newAccount;
  }
  async saveGame(save) {
    const id = this.generateId();
    const gameSave = {
      id,
      twitterAccountId: save.twitterAccountId || null,
      gameData: save.gameData || "",
      lastSaved: /* @__PURE__ */ new Date()
    };
    this.gameSaves.set(id, gameSave);
    return gameSave;
  }
  async loadGame(twitterAccountId) {
    return Array.from(this.gameSaves.values()).find(
      (save) => save.twitterAccountId === twitterAccountId
    );
  }
  async updateGameSave(twitterAccountId, gameData) {
    const existingSave = await this.loadGame(twitterAccountId);
    if (existingSave) {
      const updatedSave = {
        ...existingSave,
        gameData,
        lastSaved: /* @__PURE__ */ new Date()
      };
      this.gameSaves.set(existingSave.id, updatedSave);
      return updatedSave;
    }
    return this.saveGame({ twitterAccountId, gameData });
  }
};
var storage = new MemStorage();

// shared/schema.ts
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
var twitterAccounts = pgTable("twitter_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  twitterHandle: text("twitter_handle").notNull().unique(),
  displayName: text("display_name"),
  createdAt: timestamp("created_at").defaultNow()
});
var gameSaves = pgTable("game_saves", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  twitterAccountId: varchar("twitter_account_id").references(() => twitterAccounts.id),
  gameData: text("game_data").notNull(),
  // JSON string
  lastSaved: timestamp("last_saved").defaultNow()
});
var insertTwitterAccountSchema = createInsertSchema(twitterAccounts).pick({
  twitterHandle: true,
  displayName: true
});
var insertGameSaveSchema = createInsertSchema(gameSaves).pick({
  twitterAccountId: true,
  gameData: true
});

// server/routes.ts
async function registerRoutes(app2) {
  app2.post("/api/twitter-account", async (req, res) => {
    try {
      const data = insertTwitterAccountSchema.parse(req.body);
      const existingAccount = await storage.getTwitterAccount(data.twitterHandle);
      if (existingAccount) {
        return res.json(existingAccount);
      }
      const account = await storage.createTwitterAccount(data);
      res.json(account);
    } catch (error) {
      console.error("Error creating Twitter account:", error);
      res.status(500).json({ message: "Failed to create Twitter account" });
    }
  });
  app2.get("/api/twitter-account/:handle", async (req, res) => {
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
  app2.post("/api/game-save", async (req, res) => {
    try {
      const data = insertGameSaveSchema.parse(req.body);
      const existingSave = await storage.loadGame(data.twitterAccountId);
      if (existingSave) {
        const updatedSave = await storage.updateGameSave(data.twitterAccountId, data.gameData);
        res.json(updatedSave);
      } else {
        const gameSave = await storage.saveGame(data);
        res.json(gameSave);
      }
    } catch (error) {
      console.error("Error saving game:", error);
      res.status(500).json({ message: "Failed to save game" });
    }
  });
  app2.get("/api/game-save/:twitterAccountId", async (req, res) => {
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
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
