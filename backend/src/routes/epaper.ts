import type { FastifyPluginAsync } from "fastify";
import { prisma } from "../lib/prisma.js";
import { hashToken } from "../lib/auth.js";

async function checkSubscriberSubscription(
  authHeader: string | undefined,
  publicationId: string
): Promise<boolean> {
  const token = authHeader?.replace(/^Bearer\s+/i, "").trim();
  if (!token) return false;

  const session = await prisma.subscriberSession.findFirst({
    where: {
      tokenHash: hashToken(token),
      expiresAt: { gt: new Date() },
    },
    include: {
      subscriber: {
        include: {
          subscriptions: {
            where: {
              status: "ACTIVE",
              expiresAt: { gt: new Date() },
              plan: { publicationId },
            },
          },
        },
      },
    },
  });

  return Boolean(session && session.subscriber.subscriptions.length > 0);
}

export const epaperRoutes: FastifyPluginAsync = async (app) => {
  app.get("/editions", async (req) => {
    const { publication = "pub-vyapar-hi" } = req.query as {
      publication?: string;
    };

    const editions = await prisma.ePaperEdition.findMany({
      where: { publicationId: publication, status: "PUBLISHED" },
      include: {
        pages: {
          orderBy: { pageNumber: "asc" },
          include: { hotspots: true },
        },
      },
      orderBy: [{ editionDate: "desc" }, { createdAt: "desc" }],
      take: 20,
    });

    return {
      success: true,
      count: editions.length,
      editions,
    };
  });

  app.get("/editions/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    const edition = await prisma.ePaperEdition.findUnique({
      where: { id },
      include: {
        pages: {
          orderBy: { pageNumber: "asc" },
          include: { hotspots: true },
        },
      },
    });

    if (!edition || edition.status !== "PUBLISHED") {
      return reply.status(404).send({ success: false, error: "Edition not found" });
    }

    const hasSub = await checkSubscriberSubscription(
      req.headers.authorization,
      edition.publicationId
    );

    return {
      success: true,
      hasActiveSubscription: hasSub,
      edition,
    };
  });
};
