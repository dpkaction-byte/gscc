import { db } from "./db";
import { 
  downloadLogs, 
  installStatus,
  type DownloadLog,
  type InstallStatus,
  type InsertDownloadLog,
  type InsertInstallStatus
} from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  logDownload(log: InsertDownloadLog): Promise<DownloadLog>;
  getRecentDownloads(): Promise<DownloadLog[]>;
  updateInstallStatus(status: InsertInstallStatus): Promise<InstallStatus>;
  getInstallStatus(): Promise<InstallStatus[]>;
}

export class DatabaseStorage implements IStorage {
  async logDownload(log: InsertDownloadLog): Promise<DownloadLog> {
    const [inserted] = await db.insert(downloadLogs).values(log).returning();
    return inserted;
  }

  async getRecentDownloads(): Promise<DownloadLog[]> {
    return await db.select().from(downloadLogs).orderBy(desc(downloadLogs.timestamp)).limit(5);
  }

  async updateInstallStatus(status: InsertInstallStatus): Promise<InstallStatus> {
    const [updated] = await db.insert(installStatus).values(status).returning();
    return updated;
  }

  async getInstallStatus(): Promise<InstallStatus[]> {
    return await db.select().from(installStatus).orderBy(desc(installStatus.updatedAt)).limit(10);
  }
}

export const storage = new DatabaseStorage();
