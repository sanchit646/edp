var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  BRANCH_CONFIGS: () => BRANCH_CONFIGS,
  accessoryOptions: () => accessoryOptions,
  branches: () => branches,
  carModelConfig: () => carModelConfig,
  carModelConfigs: () => carModelConfigs,
  carModels: () => carModels,
  dealershipBranch: () => dealershipBranch,
  dealershipBranches: () => dealershipBranches,
  dealershipUsers: () => dealershipUsers,
  displayEntriesDb: () => displayEntriesDb,
  displayEntrySchema: () => displayEntrySchema,
  loginSchema: () => loginSchema
});
import { z } from "zod";
import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, jsonb, boolean } from "drizzle-orm/pg-core";
var carModels = [
  "alcazar",
  "creta",
  "i20",
  "verna",
  "venue",
  "exter",
  "grand-i10"
];
var displayEntrySchema = z.object({
  id: z.string().optional(),
  customerName: z.string().min(1, "Customer name is required"),
  carModel: z.enum(carModels),
  accessories: z.array(z.string()).default([]),
  displayNow: z.boolean().default(true),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
});
var carModelConfig = z.object({
  name: z.string(),
  displayName: z.string(),
  youtubePlaylistId: z.string(),
  commercialIds: z.array(z.string()),
  tagline: z.string(),
  features: z.array(z.string())
});
var dealershipBranch = z.object({
  id: z.string(),
  name: z.string(),
  displayName: z.string(),
  primaryColor: z.string().default("#1e40af"),
  // Hyundai blue
  secondaryColor: z.string().default("#e3f2fd"),
  // Light blue
  welcomeMessage: z.string().default("Welcome to"),
  tagline: z.string().default("Your trusted Hyundai partner"),
  isActive: z.boolean().default(true)
});
var dealershipBranches = {
  "mandi": {
    id: "mandi",
    name: "mandi",
    displayName: "Dev Bhoomi Hyundai - Mandi",
    primaryColor: "#1e40af",
    secondaryColor: "#e3f2fd",
    welcomeMessage: "Welcome to",
    tagline: "Your trusted Hyundai partner",
    isActive: true
  },
  "karsog": {
    id: "karsog",
    name: "karsog",
    displayName: "Dev Bhoomi Hyundai - Karsog",
    primaryColor: "#1e40af",
    secondaryColor: "#e3f2fd",
    welcomeMessage: "Welcome to",
    tagline: "Your trusted Hyundai partner",
    isActive: true
  },
  "jogindernagar": {
    id: "jogindernagar",
    name: "jogindernagar",
    displayName: "Dev Bhoomi Hyundai - Jogindernagar",
    primaryColor: "#1e40af",
    secondaryColor: "#e3f2fd",
    welcomeMessage: "Welcome to",
    tagline: "Your trusted Hyundai partner",
    isActive: true
  },
  "sarkaghat": {
    id: "sarkaghat",
    name: "sarkaghat",
    displayName: "Dev Bhoomi Hyundai - Sarkaghat",
    primaryColor: "#1e40af",
    secondaryColor: "#e3f2fd",
    welcomeMessage: "Welcome to",
    tagline: "Your trusted Hyundai partner",
    isActive: true
  },
  "bilaspur": {
    id: "bilaspur",
    name: "bilaspur",
    displayName: "Dev Bhoomi Hyundai - Bilaspur",
    primaryColor: "#1e40af",
    secondaryColor: "#e3f2fd",
    welcomeMessage: "Welcome to",
    tagline: "Your trusted Hyundai partner",
    isActive: true
  },
  "ghumarwein": {
    id: "ghumarwein",
    name: "ghumarwein",
    displayName: "Dev Bhoomi Hyundai - Ghumarwein",
    primaryColor: "#1e40af",
    secondaryColor: "#e3f2fd",
    welcomeMessage: "Welcome to",
    tagline: "Your trusted Hyundai partner",
    isActive: true
  },
  "shimla": {
    id: "shimla",
    name: "shimla",
    displayName: "Dev Bhoomi Hyundai - Shimla",
    primaryColor: "#1e40af",
    secondaryColor: "#e3f2fd",
    welcomeMessage: "Welcome to",
    tagline: "Your trusted Hyundai partner",
    isActive: true
  },
  "rohru": {
    id: "rohru",
    name: "rohru",
    displayName: "Dev Bhoomi Hyundai - Rohru",
    primaryColor: "#1e40af",
    secondaryColor: "#e3f2fd",
    welcomeMessage: "Welcome to",
    tagline: "Your trusted Hyundai partner",
    isActive: true
  },
  "rampur": {
    id: "rampur",
    name: "rampur",
    displayName: "Dev Bhoomi Hyundai - Rampur",
    primaryColor: "#1e40af",
    secondaryColor: "#e3f2fd",
    welcomeMessage: "Welcome to",
    tagline: "Your trusted Hyundai partner",
    isActive: true
  }
};
var carModelConfigs = {
  "alcazar": {
    name: "alcazar",
    displayName: "Hyundai Alcazar",
    youtubePlaylistId: "PLrAXtmRdnEQeiixAu-xgnoN8w9H9FVapg",
    commercialIds: ["YUAENugq5iM", "D3ZC-qJHPV4", "Hfqj4bPXfqc"],
    tagline: "The Premium 7-Seater SUV",
    features: ["7-Seater", "Premium Interior", "Advanced Safety"]
  },
  "creta": {
    name: "creta",
    displayName: "Hyundai Creta",
    youtubePlaylistId: "PLrAXtmRdnEQeiixAu-xgnoN8w9H9FVapg",
    commercialIds: ["FhKX_M8wIJU", "xNNuWNRJGrw", "kAd5YNJ_JJY"],
    tagline: "The Ultimate SUV Experience",
    features: ["Smart Technology", "Spacious Interior", "Bold Design"]
  },
  "i20": {
    name: "i20",
    displayName: "Hyundai i20",
    youtubePlaylistId: "PLrAXtmRdnEQeiixAu-xgnoN8w9H9FVapg",
    commercialIds: ["Bh8qnCqRCr4", "x0x7WrGKV7k", "qNwfm9hs0dI"],
    tagline: "Sporty & Stylish Hatchback",
    features: ["Sporty Design", "Advanced Connectivity", "Efficient Performance"]
  },
  "verna": {
    name: "verna",
    displayName: "Hyundai Verna",
    youtubePlaylistId: "PLrAXtmRdnEQeiixAu-xgnoN8w9H9FVapg",
    commercialIds: ["C9YWjYxpCxw", "MVQSnyKOdmQ", "Tz4s-jKrb2Y"],
    tagline: "The Premium Sedan",
    features: ["Premium Features", "Comfortable Ride", "Elegant Design"]
  },
  "venue": {
    name: "venue",
    displayName: "Hyundai Venue",
    youtubePlaylistId: "PLrAXtmRdnEQeiixAu-xgnoN8w9H9FVapg",
    commercialIds: ["yzTuBuRdAyA", "8jZWrS5A4Wg", "R4sqmjBdGvQ"],
    tagline: "India's First Connected SUV",
    features: ["Connected Technology", "Compact SUV", "Urban Smart"]
  },
  "exter": {
    name: "exter",
    displayName: "Hyundai Exter",
    youtubePlaylistId: "PLrAXtmRdnEQeiixAu-xgnoN8w9H9FVapg",
    commercialIds: ["J6CdLWJqnNk", "KX5SxQSPZNo", "yJlO0wWpDw8"],
    tagline: "The Smart Mobility Solution",
    features: ["Rugged Design", "Advanced Safety", "Smart Features"]
  },
  "grand-i10": {
    name: "grand-i10",
    displayName: "Hyundai Grand i10",
    youtubePlaylistId: "PLrAXtmRdnEQeiixAu-xgnoN8w9H9FVapg",
    commercialIds: ["abc123", "def456", "ghi789"],
    tagline: "Smart & Efficient Hatchback",
    features: ["Fuel Efficient", "Smart Technology", "Compact Design"]
  }
};
var accessoryOptions = [
  "floor-mats",
  "seat-covers",
  "roof-carrier",
  "mudguards",
  "door-visors",
  "body-covers",
  "chrome-accessories"
];
var branches = pgTable("branches", {
  id: varchar("id").primaryKey(),
  displayName: varchar("display_name").notNull(),
  city: varchar("city").notNull(),
  address: text("address"),
  phone: varchar("phone"),
  tagline: text("tagline"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var dealershipUsers = pgTable("dealership_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username").unique().notNull(),
  password: varchar("password").notNull(),
  // Will be hashed
  branchId: varchar("branch_id").references(() => branches.id).notNull(),
  role: varchar("role").default("admin"),
  // admin, viewer
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var displayEntriesDb = pgTable("display_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  branchId: varchar("branch_id").references(() => branches.id).notNull(),
  customerName: varchar("customer_name").notNull(),
  carModel: varchar("car_model").notNull(),
  accessories: jsonb("accessories").default([]),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required")
});
var BRANCH_CONFIGS = dealershipBranches;

// server/storage.ts
import { randomUUID } from "crypto";

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq, desc } from "drizzle-orm";
import bcrypt from "bcrypt";
var MemStorage = class {
  users;
  branches;
  currentDisplay = null;
  history = [];
  constructor() {
    this.users = /* @__PURE__ */ new Map();
    this.branches = /* @__PURE__ */ new Map();
    Object.values(BRANCH_CONFIGS).forEach((branchConfig) => {
      const branch = {
        id: branchConfig.id,
        displayName: branchConfig.displayName,
        city: branchConfig.name,
        // Use name as city for now
        address: `${branchConfig.displayName} Address`,
        phone: "+91-XXXXXXXXX",
        tagline: branchConfig.tagline,
        isActive: true,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      this.branches.set(branch.id, branch);
    });
  }
  async authenticateUser(username, password) {
    const user = Array.from(this.users.values()).find((u) => u.username === username);
    if (!user) return null;
    return user.password === password ? user : null;
  }
  async getUserByUsername(username) {
    return Array.from(this.users.values()).find((u) => u.username === username) || null;
  }
  async createUser(userData) {
    const id = randomUUID();
    const user = {
      ...userData,
      id,
      role: userData.role || "admin",
      isActive: userData.isActive ?? true,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.users.set(id, user);
    return user;
  }
  async getAllBranches() {
    return Array.from(this.branches.values()).filter((b) => b.isActive);
  }
  async getBranchById(id) {
    return this.branches.get(id) || null;
  }
  async createBranch(branchData) {
    const branch = {
      ...branchData,
      address: branchData.address || null,
      phone: branchData.phone || null,
      tagline: branchData.tagline || null,
      isActive: branchData.isActive ?? true,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.branches.set(branch.id, branch);
    return branch;
  }
  async getCurrentDisplay() {
    return this.currentDisplay;
  }
  async updateDisplay(entry) {
    if (this.currentDisplay) {
      await this.addToHistory(this.currentDisplay);
    }
    this.currentDisplay = {
      ...entry,
      id: randomUUID(),
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
  }
  async clearDisplay() {
    if (this.currentDisplay) {
      await this.addToHistory(this.currentDisplay);
    }
    this.currentDisplay = null;
  }
  async getDisplayHistory(branchId, limit = 50) {
    return this.history.slice(0, limit).sort((a, b) => new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime());
  }
  async addToHistory(entry) {
    this.history.unshift(entry);
    if (this.history.length > 100) {
      this.history = this.history.slice(0, 100);
    }
  }
};
var storage = new MemStorage();

// server/routes.ts
import { z as z2 } from "zod";
async function registerRoutes(app2) {
  app2.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  });
  app2.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password, branchId } = loginSchema.extend({
        branchId: z2.string().min(1, "Branch ID is required")
      }).parse(req.body);
      if (!BRANCH_CONFIGS[branchId]) {
        return res.status(400).json({ message: "Invalid branch ID" });
      }
      const user = await storage.authenticateUser(username, password);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      if (user.branchId !== branchId) {
        return res.status(403).json({ message: "Access denied for this location" });
      }
      const { password: _, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Authentication failed" });
    }
  });
  app2.post("/api/setup-demo", async (req, res) => {
    try {
      for (const branch of Object.values(BRANCH_CONFIGS)) {
        const username = `admin-${branch.id}`;
        const existingUser = await storage.getUserByUsername(username);
        if (!existingUser) {
          await storage.createUser({
            username,
            password: "admin123",
            // Will be hashed in DatabaseStorage
            branchId: branch.id,
            role: "admin",
            isActive: true
          });
        }
      }
      const generalAdmin = await storage.getUserByUsername("admin");
      if (!generalAdmin) {
        await storage.createUser({
          username: "admin",
          password: "admin123",
          branchId: "mandi",
          // Default branch
          role: "admin",
          isActive: true
        });
      }
      res.json({ message: "Demo users created successfully" });
    } catch (error) {
      console.error("Setup error:", error);
      res.status(500).json({ message: "Failed to create demo users" });
    }
  });
  app2.get("/api/branches", async (req, res) => {
    try {
      const branches2 = await storage.getAllBranches();
      res.json(branches2);
    } catch (error) {
      console.error("Branches error:", error);
      res.status(500).json({ message: "Failed to fetch branches" });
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
