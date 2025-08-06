import { 
  type DealershipUser, 
  type InsertDealershipUser, 
  type Branch, 
  type InsertBranch,
  type DisplayEntry,
  type InsertDisplayEntry,
  BRANCH_CONFIGS
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { branches, dealershipUsers, displayEntriesDb } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // Authentication operations
  authenticateUser(username: string, password: string): Promise<DealershipUser | null>;
  getUserByUsername(username: string): Promise<DealershipUser | null>;
  createUser(user: InsertDealershipUser): Promise<DealershipUser>;
  
  // Branch operations
  getAllBranches(): Promise<Branch[]>;
  getBranchById(id: string): Promise<Branch | null>;
  createBranch(branch: InsertBranch): Promise<Branch>;
  
  // Display entry operations
  getCurrentDisplay(branchId?: string): Promise<DisplayEntry | null>;
  updateDisplay(entry: InsertDisplayEntry, branchId?: string): Promise<void>;
  clearDisplay(branchId?: string): Promise<void>;
  
  // History operations  
  getDisplayHistory(branchId?: string, limit?: number): Promise<DisplayEntry[]>;
  addToHistory(entry: DisplayEntry): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async authenticateUser(username: string, password: string): Promise<DealershipUser | null> {
    console.log('🔐 [STORAGE] Authenticating user:', username);
    
    try {
      // Test database connection first
      console.log('🔐 [STORAGE] Testing database connection...');
      const testQuery = await db.select().from(dealershipUsers).limit(1);
      console.log('🔐 [STORAGE] Database connection OK, found', testQuery.length, 'total users');
      
      console.log('🔐 [STORAGE] Querying for username:', username);
      const results = await db.select().from(dealershipUsers).where(eq(dealershipUsers.username, username));
      console.log('🔐 [STORAGE] Query results:', results.length, 'users found');
      
      if (results.length > 0) {
        console.log('🔐 [STORAGE] Found user data:', {
          username: results[0].username,
          branchId: results[0].branchId,
          role: results[0].role,
          passwordLength: results[0].password?.length
        });
      }
      
      const [user] = results;
      
      if (!user) {
        console.log('🔐 [STORAGE] User not found:', username);
        return null;
      }
      
      console.log('🔐 [STORAGE] Checking password...');
      const isValid = await bcrypt.compare(password, user.password);
      console.log('🔐 [STORAGE] Password valid:', isValid);
      
      return isValid ? user : null;
    } catch (error) {
      console.error('🔐 [STORAGE] Database error:', error);
      return null;
    }
  }

  async getUserByUsername(username: string): Promise<DealershipUser | null> {
    const [user] = await db.select().from(dealershipUsers).where(eq(dealershipUsers.username, username));
    return user || null;
  }

  async createUser(userData: InsertDealershipUser): Promise<DealershipUser> {
    const hashedPassword = await bcrypt.hash(userData.password, 12);
    const [user] = await db
      .insert(dealershipUsers)
      .values({ ...userData, password: hashedPassword })
      .returning();
    return user;
  }

  async getAllBranches(): Promise<Branch[]> {
    return await db.select().from(branches).where(eq(branches.isActive, true));
  }

  async getBranchById(id: string): Promise<Branch | null> {
    const [branch] = await db.select().from(branches).where(eq(branches.id, id));
    return branch || null;
  }

  async createBranch(branchData: InsertBranch): Promise<Branch> {
    const [branch] = await db.insert(branches).values(branchData).returning();
    return branch;
  }

  async getCurrentDisplay(branchId?: string): Promise<DisplayEntry | null> {
    // For now, return Firebase-style data structure
    // This will be integrated with real-time sync later
    return null;
  }

  async updateDisplay(entry: InsertDisplayEntry, branchId?: string): Promise<void> {
    // For now, Firebase handles real-time updates
    // Database will store backup/history
  }

  async clearDisplay(branchId?: string): Promise<void> {
    // For now, Firebase handles real-time updates
  }

  async getDisplayHistory(branchId?: string, limit: number = 50): Promise<DisplayEntry[]> {
    let query = db.select().from(displayEntriesDb);
    
    if (branchId) {
      query = query.where(eq(displayEntriesDb.branchId, branchId));
    }
    
    const results = await query.orderBy(desc(displayEntriesDb.createdAt)).limit(limit);
    
    // Convert database format to DisplayEntry format
    return results.map(row => ({
      id: row.id,
      customerName: row.customerName,
      carModel: row.carModel as any, // Cast to match enum
      accessories: (row.accessories as string[]) || [],
      displayNow: row.isActive || false,
      createdAt: row.createdAt?.toISOString() || new Date().toISOString(),
      updatedAt: row.createdAt?.toISOString() || new Date().toISOString()
    }));
  }

  async addToHistory(entry: DisplayEntry): Promise<void> {
    // Store in database for history tracking
  }
}

// In-memory storage for development/fallback
export class MemStorage implements IStorage {
  private users: Map<string, DealershipUser>;
  private branches: Map<string, Branch>;
  private currentDisplay: DisplayEntry | null = null;
  private history: DisplayEntry[] = [];

  constructor() {
    this.users = new Map();
    this.branches = new Map();
    
    // Initialize with default branch data
    Object.values(BRANCH_CONFIGS).forEach(branchConfig => {
      const branch: Branch = {
        id: branchConfig.id,
        displayName: branchConfig.displayName,
        city: branchConfig.name, // Use name as city for now
        address: `${branchConfig.displayName} Address`,
        phone: '+91-XXXXXXXXX',
        tagline: branchConfig.tagline,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      this.branches.set(branch.id, branch);
    });
  }

  async authenticateUser(username: string, password: string): Promise<DealershipUser | null> {
    const user = Array.from(this.users.values()).find(u => u.username === username);
    if (!user) return null;
    
    // Simple password check for demo (in production, use bcrypt)
    return user.password === password ? user : null;
  }

  async getUserByUsername(username: string): Promise<DealershipUser | null> {
    return Array.from(this.users.values()).find(u => u.username === username) || null;
  }

  async createUser(userData: InsertDealershipUser): Promise<DealershipUser> {
    const id = randomUUID();
    const user: DealershipUser = { 
      ...userData, 
      id,
      role: userData.role || 'admin',
      isActive: userData.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async getAllBranches(): Promise<Branch[]> {
    return Array.from(this.branches.values()).filter(b => b.isActive);
  }

  async getBranchById(id: string): Promise<Branch | null> {
    return this.branches.get(id) || null;
  }

  async createBranch(branchData: InsertBranch): Promise<Branch> {
    const branch: Branch = {
      ...branchData,
      address: branchData.address || null,
      phone: branchData.phone || null,
      tagline: branchData.tagline || null,
      isActive: branchData.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.branches.set(branch.id, branch);
    return branch;
  }

  async getCurrentDisplay(): Promise<DisplayEntry | null> {
    return this.currentDisplay;
  }

  async updateDisplay(entry: InsertDisplayEntry): Promise<void> {
    if (this.currentDisplay) {
      await this.addToHistory(this.currentDisplay);
    }
    this.currentDisplay = {
      ...entry,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  async clearDisplay(): Promise<void> {
    if (this.currentDisplay) {
      await this.addToHistory(this.currentDisplay);
    }
    this.currentDisplay = null;
  }

  async getDisplayHistory(branchId?: string, limit: number = 50): Promise<DisplayEntry[]> {
    return this.history
      .slice(0, limit)
      .sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
  }

  async addToHistory(entry: DisplayEntry): Promise<void> {
    this.history.unshift(entry);
    if (this.history.length > 100) {
      this.history = this.history.slice(0, 100);
    }
  }
}

export const storage = new MemStorage();
