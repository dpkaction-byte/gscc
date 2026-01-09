import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.coins.status.path, async (req, res) => {
    const installation = await storage.getInstallStatus();
    const recentDownloads = await storage.getRecentDownloads();
    res.json({ installation, recentDownloads });
  });

  app.post(api.coins.download.path, async (req, res) => {
    try {
      const input = api.coins.download.input.parse(req.body);
      await storage.logDownload({ coinName: input.coin, version: "29.2" });
      
      const filename = `${input.coin}-29.2-win64-setup.exe`;
      // Return a simulated download URL
      res.json({ 
        url: `/downloads/${filename}`, 
        filename: filename 
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid coin selection" });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.coins.install.path, async (req, res) => {
    try {
      const input = api.coins.install.input.parse(req.body);
      
      // Simulate installation steps
      const steps = [
        "Downloading source...",
        "Configuring build environment...",
        "Compiling kernel...",
        "Finalizing installation..."
      ];

      const jobId = Math.random().toString(36).substring(7);
      
      // Run async "installation"
      (async () => {
        for (let i = 0; i < steps.length; i++) {
          await storage.updateInstallStatus({
            step: steps[i],
            status: "in_progress",
            progress: Math.round(((i + 1) / steps.length) * 100)
          });
          await new Promise(r => setTimeout(r, 2000));
        }
        await storage.updateInstallStatus({
          step: "Installation complete",
          status: "completed",
          progress: 100
        });
      })();

      res.status(202).json({ message: "Installation started", jobId });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid coin selection" });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
