import { z } from "zod";
import { sql } from 'drizzle-orm';
import { pgTable, varchar, timestamp, text, jsonb, boolean } from 'drizzle-orm/pg-core';

export const carModels = [
  "alcazar",
  "creta", 
  "i20",
  "verna",
  "venue",
  "exter",
  "grand-i10"
] as const;

export type CarModel = typeof carModels[number];

export const displayEntrySchema = z.object({
  id: z.string().optional(),
  customerName: z.string().min(1, "Customer name is required"),
  carModel: z.enum(carModels),
  accessories: z.array(z.string()).default([]),
  displayNow: z.boolean().default(true),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
});

export type DisplayEntry = z.infer<typeof displayEntrySchema>;
export type InsertDisplayEntry = Omit<DisplayEntry, 'id' | 'createdAt' | 'updatedAt'>;

export const carModelConfig = z.object({
  name: z.string(),
  displayName: z.string(),
  youtubePlaylistId: z.string(),
  commercialIds: z.array(z.string()),
  tagline: z.string(),
  features: z.array(z.string())
});

export type CarModelConfig = z.infer<typeof carModelConfig>;

// Dealership Branch Configuration
export const dealershipBranch = z.object({
  id: z.string(),
  name: z.string(),
  displayName: z.string(),
  primaryColor: z.string().default("#1e40af"), // Hyundai blue
  secondaryColor: z.string().default("#e3f2fd"), // Light blue
  welcomeMessage: z.string().default("Welcome to"),
  tagline: z.string().default("Your trusted Hyundai partner"),
  isActive: z.boolean().default(true)
});

export type DealershipBranch = z.infer<typeof dealershipBranch>;

// Predefined Dealership Branches
export const dealershipBranches: Record<string, DealershipBranch> = {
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
  },
  "master-admin": {
    id: "master-admin",
    name: "master-admin",
    displayName: "Master Admin Portal",
    primaryColor: "#dc2626",
    secondaryColor: "#fef2f2",
    welcomeMessage: "Master Admin",
    tagline: "Full system access",
    isActive: true
  }
};

export const carModelConfigs: Record<CarModel, CarModelConfig> = {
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

export const accessoryOptions = [
  "floor-mats",
  "seat-covers", 
  "roof-carrier",
  "mudguards",
  "door-visors",
  "body-covers",
  "chrome-accessories"
] as const;

export type AccessoryOption = typeof accessoryOptions[number];

// Database tables for authentication
export const branches = pgTable('branches', {
  id: varchar('id').primaryKey(),
  displayName: varchar('display_name').notNull(),
  city: varchar('city').notNull(),
  address: text('address'),
  phone: varchar('phone'),
  tagline: text('tagline'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const dealershipUsers = pgTable('dealership_users', {
  id: varchar('id').primaryKey().default(sql`gen_random_uuid()`),
  username: varchar('username').unique().notNull(),
  password: varchar('password').notNull(), // Will be hashed
  branchId: varchar('branch_id').references(() => branches.id).notNull(),
  role: varchar('role').default('admin'), // admin, viewer
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const displayEntriesDb = pgTable('display_entries', {
  id: varchar('id').primaryKey().default(sql`gen_random_uuid()`),
  branchId: varchar('branch_id').references(() => branches.id).notNull(),
  customerName: varchar('customer_name').notNull(),
  carModel: varchar('car_model').notNull(),
  accessories: jsonb('accessories').default([]),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// Types for database operations
export type Branch = typeof branches.$inferSelect;
export type InsertBranch = typeof branches.$inferInsert;
export type DealershipUser = typeof dealershipUsers.$inferSelect;
export type InsertDealershipUser = typeof dealershipUsers.$inferInsert;
export type DisplayEntryDb = typeof displayEntriesDb.$inferSelect;
export type InsertDisplayEntryDb = typeof displayEntriesDb.$inferInsert;

// Authentication schemas
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginForm = z.infer<typeof loginSchema>;

// Remove duplicate exports

// Updated branch configurations for 9 Himachal Pradesh locations
export const BRANCH_CONFIGS: Record<string, DealershipBranch> = {
  ...dealershipBranches,
  "master-admin": {
    id: "master-admin",
    name: "master-admin", 
    displayName: "Master Admin Portal",
    primaryColor: "#dc2626",
    secondaryColor: "#fef2f2",
    welcomeMessage: "Master Admin",
    tagline: "Full system access",
    isActive: true
  }
};
