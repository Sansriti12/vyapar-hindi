import type { FastifyPluginAsync } from "fastify";
import crypto from "node:crypto";
import Razorpay from "razorpay";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import {
  generateSessionToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "../lib/auth.js";

const registerSchema = z.object({
  publicationId: z.enum(["pub-vyapar-hi", "pub-vyapar-gu"]).default("pub-vyapar-hi"),
  email: z.string().email(),
  fullName: z.string().min(2),
  username: z
    .string()
    .min(3)
    .max(40)
    .regex(/^[a-zA-Z0-9_.-]+$/, "Username can only use letters, numbers, _, ., -")
    .optional(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  publicationId: z.enum(["pub-vyapar-hi", "pub-vyapar-gu"]).default("pub-vyapar-hi"),
  identifier: z.string().min(2).optional(),
  email: z.string().min(2).optional(),
  password: z.string().min(1),
});

const createOrderSchema = z.object({
  planId: z.string().min(2),
  email: z.string().email(),
  fullName: z.string().min(2).optional(),
});

const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string().optional(),
  email: z.string().email(),
  planId: z.string().min(2),
});

export const authAndPaymentRoutes: FastifyPluginAsync = async (app) => {
  app.get("/subscriptions/plans", async (req) => {
    const { publication } = req.query as { publication?: string };
    const plans = await prisma.subscriptionPlan.findMany({
      where: {
        isActive: true,
        ...(publication ? { publicationId: publication } : {}),
      },
      orderBy: { priceInr: "asc" },
    });

    return {
      success: true,
      plans: plans.map((p) => ({
        ...p,
        priceInr: Number(p.priceInr),
        pricePaise: Math.round(Number(p.priceInr) * 100),
      })),
    };
  });

  app.post("/subscriber/auth/register", async (req, reply) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors[0]?.message || "Invalid registration input",
      });
    }

    const publicationId = parsed.data.publicationId;
    const email = parsed.data.email.toLowerCase().trim();
    const username = parsed.data.username ? parsed.data.username.toLowerCase().trim() : null;
    const existing = await prisma.subscriber.findUnique({
      where: { publicationId_email: { publicationId, email } },
    });
    if (existing) {
      return reply.status(409).send({
        success: false,
        error: "An account with this email already exists.",
      });
    }
    if (username) {
      const existingUser = await prisma.subscriber.findUnique({
        where: { publicationId_username: { publicationId, username } },
      });
      if (existingUser) {
        return reply.status(409).send({
          success: false,
          error: "This username is already taken.",
        });
      }
    }

    const subscriber = await prisma.subscriber.create({
      data: {
        publicationId,
        email,
        username,
        fullName: parsed.data.fullName.trim(),
        passwordHash: hashPassword(parsed.data.password),
      },
    });

    const { raw, hash } = generateSessionToken();
    await prisma.subscriberSession.create({
      data: {
        subscriberId: subscriber.id,
        tokenHash: hash,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return reply.status(201).send({
      success: true,
      token: raw,
      hasActiveSubscription: false,
      subscriber: {
        id: subscriber.id,
        email: subscriber.email,
        username: subscriber.username,
        fullName: subscriber.fullName,
      },
    });
  });

  app.post("/subscriber/auth/login", async (req, reply) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: "Invalid credentials" });
    }

    const publicationId = parsed.data.publicationId;
    const rawId = (parsed.data.identifier || parsed.data.email || "").toLowerCase().trim();
    if (!rawId) {
      return reply.status(400).send({ success: false, error: "Email or username is required" });
    }
    const subscriber = await prisma.subscriber.findFirst({
      where: {
        publicationId,
        ...(rawId.includes("@") ? { email: rawId } : { username: rawId }),
      },
      include: {
        subscriptions: {
          where: { status: "ACTIVE", expiresAt: { gt: new Date() } },
          include: { plan: true },
        },
      },
    });

    if (!subscriber || !verifyPassword(parsed.data.password, subscriber.passwordHash)) {
      return reply.status(401).send({
        success: false,
        error: "Invalid email or password",
      });
    }

    const { raw, hash } = generateSessionToken();
    await prisma.subscriberSession.create({
      data: {
        subscriberId: subscriber.id,
        tokenHash: hash,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      success: true,
      token: raw,
      hasActiveSubscription: subscriber.subscriptions.length > 0,
      subscriptions: subscriber.subscriptions,
      subscriber: {
        id: subscriber.id,
        email: subscriber.email,
        fullName: subscriber.fullName,
      },
    };
  });

  app.get("/subscriber/auth/me", async (req, reply) => {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      return reply.status(401).send({ success: false, error: "Unauthorized" });
    }

    const session = await prisma.subscriberSession.findFirst({
      where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
      include: {
        subscriber: {
          include: {
            subscriptions: {
              where: { status: "ACTIVE", expiresAt: { gt: new Date() } },
              include: { plan: true },
            },
          },
        },
      },
    });

    if (!session) {
      return reply.status(401).send({ success: false, error: "Session expired" });
    }

    return {
      success: true,
      hasActiveSubscription: session.subscriber.subscriptions.length > 0,
      subscriber: {
        id: session.subscriber.id,
        email: session.subscriber.email,
        fullName: session.subscriber.fullName,
      },
      subscriptions: session.subscriber.subscriptions,
    };
  });

  app.post("/payments/create-order", async (req, reply) => {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors[0]?.message || "Invalid order payload",
      });
    }

    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: parsed.data.planId },
    });
    if (!plan || !plan.isActive) {
      return reply.status(404).send({ success: false, error: "Subscription plan not found" });
    }

    const email = parsed.data.email.toLowerCase().trim();
    let subscriber = await prisma.subscriber.findUnique({
      where: {
        publicationId_email: { publicationId: plan.publicationId, email },
      },
    });
    if (!subscriber) {
      subscriber = await prisma.subscriber.create({
        data: {
          publicationId: plan.publicationId,
          email,
          fullName: parsed.data.fullName?.trim() || email.split("@")[0],
          passwordHash: hashPassword(crypto.randomBytes(12).toString("hex")),
        },
      });
    }

    const amountPaise = Math.round(Number(plan.priceInr) * 100);
    const keyId = process.env.RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    const isSandbox = !keyId || !keySecret || keyId.includes("placeholder");

    let razorpayOrderId = `order_sandbox_${crypto.randomBytes(8).toString("hex")}`;
    if (!isSandbox) {
      const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const created = await rzp.orders.create({
        amount: amountPaise,
        currency: "INR",
        receipt: `vh_${Date.now()}`,
      });
      razorpayOrderId = created.id;
    }

    await prisma.paymentOrder.create({
      data: {
        subscriberId: subscriber.id,
        planId: plan.id,
        razorpayOrderId,
        amountPaise,
        status: "CREATED",
      },
    });

    return {
      success: true,
      mode: isSandbox ? "sandbox" : "live",
      keyId: isSandbox ? "rzp_test_sandbox" : keyId,
      order: {
        id: razorpayOrderId,
        amount: amountPaise,
        currency: "INR",
        planId: plan.id,
        planNameHi: plan.nameHi,
      },
    };
  });

  app.post("/payments/verify", async (req, reply) => {
    const parsed = verifyPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: "Invalid verification payload" });
    }

    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, email, planId } =
      parsed.data;
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    const isSandbox = !keySecret || razorpayOrderId.startsWith("order_sandbox_");

    if (!isSandbox) {
      const expectedSig = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");
      if (expectedSig !== razorpaySignature) {
        return reply.status(400).send({ success: false, error: "Invalid payment signature" });
      }
    }

    const plan = await prisma.subscriptionPlan.findUnique({ where: { id: planId } });
    if (!plan) {
      return reply.status(404).send({ success: false, error: "Plan not found" });
    }

    const subscriber = await prisma.subscriber.findUnique({
      where: {
        publicationId_email: {
          publicationId: plan.publicationId,
          email: email.toLowerCase().trim(),
        },
      },
    });
    if (!subscriber) {
      return reply.status(404).send({ success: false, error: "Subscriber not found" });
    }

    await prisma.paymentOrder.updateMany({
      where: { razorpayOrderId },
      data: { razorpayPaymentId, status: "PAID" },
    });

    const expiresAt = new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000);
    const subscription = await prisma.userSubscription.create({
      data: {
        subscriberId: subscriber.id,
        planId: plan.id,
        status: "ACTIVE",
        expiresAt,
      },
    });

    const { raw, hash } = generateSessionToken();
    await prisma.subscriberSession.create({
      data: {
        subscriberId: subscriber.id,
        tokenHash: hash,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      success: true,
      token: raw,
      hasActiveSubscription: true,
      subscription,
      subscriber: {
        id: subscriber.id,
        email: subscriber.email,
        fullName: subscriber.fullName,
      },
    };
  });

  // Server-to-Server Razorpay Webhook (payment.captured / order.paid)
  app.post("/payments/webhook", async (req, reply) => {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
    const signature = String(req.headers["x-razorpay-signature"] || "");
    const payloadStr = JSON.stringify(req.body || {});

    if (webhookSecret && signature) {
      const expected = crypto
        .createHmac("sha256", webhookSecret)
        .update(payloadStr)
        .digest("hex");
      if (expected !== signature) {
        return reply.status(400).send({ success: false, error: "Invalid webhook signature" });
      }
    }

    const event = req.body as {
      event?: string;
      payload?: {
        payment?: { entity?: { id?: string; order_id?: string } };
      };
    };

    const orderId = event?.payload?.payment?.entity?.order_id;
    const paymentId = event?.payload?.payment?.entity?.id;

    if (
      orderId &&
      (event?.event === "payment.captured" || event?.event === "order.paid")
    ) {
      const order = await prisma.paymentOrder.findUnique({
        where: { razorpayOrderId: orderId },
        include: { plan: true },
      });

      if (order && order.status !== "PAID") {
        await prisma.paymentOrder.update({
          where: { id: order.id },
          data: { status: "PAID", razorpayPaymentId: paymentId || null },
        });
        await prisma.userSubscription.create({
          data: {
            subscriberId: order.subscriberId,
            planId: order.planId,
            status: "ACTIVE",
            expiresAt: new Date(
              Date.now() + order.plan.durationDays * 24 * 60 * 60 * 1000
            ),
          },
        });
      }
    }

    return { success: true, received: true };
  });

  // Real Newsletter / Daily Market Digest Subscription
  app.post("/newsletter/subscribe", async (req, reply) => {
    const body = req.body as { email?: string; publicationId?: string };
    const email = (body?.email || "").toLowerCase().trim();
    const publicationId =
      body?.publicationId === "pub-vyapar-gu" ? "pub-vyapar-gu" : "pub-vyapar-hi";
    if (!email || !email.includes("@")) {
      return reply.status(400).send({ success: false, error: "Valid email is required" });
    }

    await prisma.subscriber.upsert({
      where: { publicationId_email: { publicationId, email } },
      update: {},
      create: {
        publicationId,
        email,
        fullName: email.split("@")[0],
        passwordHash: hashPassword(crypto.randomBytes(12).toString("hex")),
      },
    });

    return { success: true, email };
  });
};
