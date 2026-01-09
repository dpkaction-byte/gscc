import { z } from "zod";
import { insertDownloadLogSchema, insertInstallStatusSchema } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  coins: {
    download: {
      method: 'POST' as const,
      path: '/api/coins/download',
      input: z.object({ coin: z.enum(['gsc', 'gdc']) }),
      responses: {
        200: z.object({ url: z.string(), filename: z.string() }),
        400: errorSchemas.validation,
      },
    },
    install: {
      method: 'POST' as const,
      path: '/api/coins/install',
      input: z.object({ coin: z.enum(['gsc', 'gdc']) }),
      responses: {
        202: z.object({ message: z.string(), jobId: z.string() }),
        400: errorSchemas.validation,
      },
    },
    status: {
      method: 'GET' as const,
      path: '/api/coins/status',
      responses: {
        200: z.object({
          installation: z.array(z.any()),
          recentDownloads: z.array(z.any()),
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
