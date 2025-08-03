import { 
  type TwitterAccount, 
  type InsertTwitterAccount,
  type GameSave,
  type InsertGameSave 
} from "@shared/schema";

export interface IStorage {
  // Twitter account operations
  getTwitterAccount(handle: string): Promise<TwitterAccount | undefined>;
  createTwitterAccount(account: InsertTwitterAccount): Promise<TwitterAccount>;
  
  // Game save operations
  saveGame(save: InsertGameSave): Promise<GameSave>;
  loadGame(twitterAccountId: string): Promise<GameSave | undefined>;
  updateGameSave(twitterAccountId: string, gameData: string): Promise<GameSave>;
}

export class MemStorage implements IStorage {
  private twitterAccounts: Map<string, TwitterAccount> = new Map();
  private gameSaves: Map<string, GameSave> = new Map();
  
  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  async getTwitterAccount(handle: string): Promise<TwitterAccount | undefined> {
    return Array.from(this.twitterAccounts.values()).find(
      account => account.twitterHandle === handle
    );
  }

  async createTwitterAccount(account: InsertTwitterAccount): Promise<TwitterAccount> {
    const id = this.generateId();
    const newAccount: TwitterAccount = {
      id,
      twitterHandle: account.twitterHandle,
      displayName: account.displayName || null,
      createdAt: new Date(),
    };
    
    this.twitterAccounts.set(id, newAccount);
    return newAccount;
  }

  async saveGame(save: InsertGameSave): Promise<GameSave> {
    const id = this.generateId();
    const gameSave: GameSave = {
      id,
      twitterAccountId: save.twitterAccountId || null,
      gameData: save.gameData || "",
      lastSaved: new Date(),
    };
    
    this.gameSaves.set(id, gameSave);
    return gameSave;
  }

  async loadGame(twitterAccountId: string): Promise<GameSave | undefined> {
    return Array.from(this.gameSaves.values()).find(
      save => save.twitterAccountId === twitterAccountId
    );
  }

  async updateGameSave(twitterAccountId: string, gameData: string): Promise<GameSave> {
    const existingSave = await this.loadGame(twitterAccountId);
    
    if (existingSave) {
      const updatedSave: GameSave = {
        ...existingSave,
        gameData,
        lastSaved: new Date(),
      };
      
      this.gameSaves.set(existingSave.id, updatedSave);
      return updatedSave;
    }
    
    // If no existing save, create a new one
    return this.saveGame({ twitterAccountId, gameData });
  }
}

export const storage = new MemStorage();
