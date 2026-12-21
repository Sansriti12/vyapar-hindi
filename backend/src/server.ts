import dotenv from "dotenv";
dotenv.config();

import fs from "node:fs";
import path from "node:path";
import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import { prisma } from "./lib/prisma.js";
import { publicContentRoutes } from "./routes/publicContent.js";
import { epaperRoutes } from "./routes/epaper.js";
import { authAndPaymentRoutes } from "./routes/authAndPayments.js";
import { adminRoutes } from "./routes/admin.js";

const PORT = parseInt(process.env.PORT || "4001", 10);
const HOST = process.env.HOST || "127.0.0.1";

const app = Fastify({
  logger: { level: process.env.NODE_ENV === "production" ? "warn" : "info" },
});

await app.register(helmet, {
  crossOriginResourcePolicy: { policy: "cross-origin" },
});

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3003")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

await app.register(cors, {
  origin: (origin, cb) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      /^http:\/\/(localhost|127\.0\.0\.1):300\d$/.test(origin)
    ) {
      return cb(null, true);
    }
    return cb(new Error("CORS origin blocked"), false);
  },
  credentials: true,
});

await app.register(multipart, {
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB PDF support
    files: 5,
  },
});

const storageRoot = path.resolve(process.cwd(), "storage");
fs.mkdirSync(storageRoot, { recursive: true });
await app.register(fastifyStatic, {
  root: storageRoot,
  prefix: "/uploads/",
  decorateReply: false,
});

app.get("/health", async () => {
  await prisma.$queryRaw`SELECT 1`;
  return {
    status: "ok",
    service: "vyapar-hub-backend",
    publications: ["pub-vyapar-hi", "pub-vyapar-gu"],
  };
});

await app.register(publicContentRoutes, { prefix: "/api/v1" });
await app.register(epaperRoutes, { prefix: "/api/v1/epaper" });
await app.register(authAndPaymentRoutes, { prefix: "/api/v1" });
await app.register(adminRoutes, { prefix: "/api/v1/admin" });

try {
  await app.listen({ port: PORT, host: HOST });
  app.log.info(`Vyapar Hub Backend running at http://${HOST}:${PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
