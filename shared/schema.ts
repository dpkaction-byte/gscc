import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const downloadLogs = pgTable("download_logs", {
  id: serial("id").primaryKey(),
  coinName: text("coin_name").notNull(),
  version: text("version").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const installStatus = pgTable("install_status", {
  id: serial("id").primaryKey(),
  step: text("step").notNull(),
  status: text("status").notNull(), // 'pending', 'in_progress', 'completed', 'failed'
  progress: integer("progress").default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDownloadLogSchema = createInsertSchema(downloadLogs).omit({ id: true, timestamp: true });
export const insertInstallStatusSchema = createInsertSchema(installStatus).omit({ id: true, updatedAt: true });

export type DownloadLog = typeof downloadLogs.$inferSelect;
export type InsertDownloadLog = z.infer<typeof insertDownloadLogSchema>;

export type InstallStatus = typeof installStatus.$inferSelect;
export type InsertInstallStatus = z.infer<typeof insertInstallStatusSchema>;

export type DownloadRequest = { coin: 'gsc' | 'gdc' };
export type InstallRequest = { coin: 'gsc' | 'gdc' };

export type StatusResponse = {
  downloads: DownloadLog[];
  installation: InstallStatus[];
};
