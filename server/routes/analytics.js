import { Router } from "express";
import { z } from "zod";
import { requireAdmin } from "../auth.js";
import { prisma } from "../db.js";
import { eventLimiter } from "../limits.js";
import { getApiMetrics } from "../metrics.js";
import { isMainAdmin } from "../security.js";

const router = Router();

const eventTypes = [
  "page_view",
  "ar_modal_viewed",
  "ar_model_launched",
  "btu_calculated",
  "quote_requested",
  "whatsapp_quote_dispatched",
];

const eventSchema = z.object({
  eventType: z.enum(eventTypes),
  city: z.string().trim().max(120).optional(),
  suburb: z.string().trim().max(120).optional(),
  path: z.string().trim().max(200).optional(),
  sessionId: z.string().trim().max(80).optional(),
  device: z.enum(["mobile", "tablet", "desktop"]).optional(),
  metadata: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]))
    .optional(),
});

router.post("/events", eventLimiter, (req, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid analytics event." });
    return;
  }
  const { eventType, city, suburb, path, sessionId, device, metadata } = parsed.data;
  if (metadata && JSON.stringify(metadata).length > 4000) {
    res.status(400).json({ error: "Analytics metadata is too large." });
    return;
  }
  prisma.analyticsEvent
    .create({
      data: {
        eventType,
        city: city || null,
        suburb: suburb || null,
        path: path || null,
        sessionId: sessionId || null,
        device: device || null,
        metadata: metadata ?? undefined,
      },
    })
    .catch(() => {});
  res.status(204).end();
});

const DAY_MS = 86_400_000;
const BTU_BUCKETS = [
  { label: "9,000 BTU", max: 9000 },
  { label: "12,000 BTU", max: 12000 },
  { label: "18,000 BTU", max: 18000 },
  { label: "24,000 BTU", max: 24000 },
  { label: "24,000+ BTU", max: Infinity },
];

function percent(part, whole) {
  return whole > 0 ? Number(((part / whole) * 100).toFixed(1)) : null;
}

function growth(current, previous) {
  if (!previous) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : Number(((sorted[middle - 1] + sorted[middle]) / 2).toFixed(1));
}

function dayKey(date) {
  return new Date(date).toISOString().slice(0, 10);
}

function effectiveBtu(quote) {
  if (quote.calculatedBtu > 0) return quote.calculatedBtu;
  if (quote.acUnit?.btuRating) return quote.acUnit.btuRating;
  const match = String(quote.capacity ?? "").match(/([\d,]+)\s*BTU/i);
  return match ? Number(match[1].replaceAll(",", "")) : 0;
}

function sourceFromReferrer(referrer) {
  if (!referrer) return "Direct";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "").toLowerCase();
    if (host.includes("google")) return "Google Search";
    if (host.includes("facebook") || host === "fb.com" || host.includes("fb.me")) return "Facebook";
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("whatsapp") || host === "wa.me") return "WhatsApp";
    if (host.includes("linkedin")) return "LinkedIn";
    if (host.includes("twitter") || host === "x.com" || host === "t.co") return "X / Twitter";
    if (host.includes("bing")) return "Bing";
    return host;
  } catch {
    return "Direct";
  }
}

router.get("/admin/analytics", requireAdmin, async (req, res, next) => {
  if (req.user.role === "DEVELOPER") {
    res.status(403).json({ error: "Developer accounts cannot view business analytics." });
    return;
  }
  const requestedDays = Number(req.query.days ?? 30);
  const days = Number.isFinite(requestedDays) ? Math.min(365, Math.max(7, Math.round(requestedDays))) : 30;
  const start = new Date(Date.now() - days * DAY_MS);
  const previousStart = new Date(start.getTime() - days * DAY_MS);
  const queryStart = performance.now();

  try {
    const [quotes, previousQuotes, events, previousPageViews, devSetting, devApproval, pendingReviews] =
      await Promise.all([
        prisma.quoteRequest.findMany({
          where: { createdAt: { gte: start } },
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            city: true,
            suburb: true,
            sessionId: true,
            createdAt: true,
            status: true,
            estimatedPrice: true,
            calculatedBtu: true,
            capacity: true,
            calculatedArea: true,
            roomLength: true,
            roomWidth: true,
            sunExposure: true,
            occupantsCount: true,
            hasAppliances: true,
            service: true,
            brand: true,
            acUnit: { select: { modelName: true, btuRating: true } },
          },
        }),
        prisma.quoteRequest.findMany({
          where: { createdAt: { gte: previousStart, lt: start } },
          select: { estimatedPrice: true, status: true },
        }),
        prisma.analyticsEvent.findMany({
          where: { createdAt: { gte: start } },
          orderBy: { createdAt: "asc" },
          select: {
            eventType: true,
            city: true,
            suburb: true,
            path: true,
            sessionId: true,
            device: true,
            metadata: true,
            createdAt: true,
          },
        }),
        prisma.analyticsEvent.count({
          where: {
            eventType: "page_view",
            createdAt: { gte: previousStart, lt: start },
          },
        }),
        prisma.systemSetting.findUnique({ where: { key: "developer_mode" } }),
        prisma.auditLog.findFirst({
          where: { action: "POST /api/admin/developer/enable" },
          orderBy: { createdAt: "desc" },
          include: { user: { select: { email: true, fullName: true } } },
        }),
        prisma.customerReview.count({ where: { status: "pending" } }),
      ]);

    const includeAudit = await isMainAdmin(req.user.sub);
    const audit = includeAudit
      ? await prisma.auditLog.findMany({
          take: 8,
          orderBy: { createdAt: "desc" },
          include: { user: { select: { email: true, fullName: true } } },
        })
      : [];
    const dbLatencyMs = Number((performance.now() - queryStart).toFixed(1));

    const statuses = ["PENDING", "CONTACTED", "DISPATCHED_WHATSAPP", "COMPLETED", "CANCELLED"];
    const statusBreakdown = Object.fromEntries(statuses.map((status) => [status, 0]));
    let pipelineValue = 0;
    let completedValue = 0;
    let previousPipeline = 0;

    for (const quote of quotes) {
      statusBreakdown[quote.status] = (statusBreakdown[quote.status] ?? 0) + 1;
      const value = Number(quote.estimatedPrice ?? 0);
      if (quote.status !== "CANCELLED") pipelineValue += value;
      if (quote.status === "COMPLETED") completedValue += value;
    }
    for (const quote of previousQuotes) {
      if (quote.status !== "CANCELLED") previousPipeline += Number(quote.estimatedPrice ?? 0);
    }

    const calculations = events.filter((event) => event.eventType === "btu_calculated").length;
    const dispatches = events.filter((event) => event.eventType === "whatsapp_quote_dispatched").length;
    const conversionRate = percent(dispatches, calculations);

    const trendMap = new Map();
    for (let index = 0; index < days; index += 1) {
      const key = dayKey(new Date(start.getTime() + index * DAY_MS));
      trendMap.set(key, { date: key, quotes: 0, value: 0, pageViews: 0 });
    }
    for (const quote of quotes) {
      const bucket = trendMap.get(dayKey(quote.createdAt));
      if (!bucket) continue;
      bucket.quotes += 1;
      if (quote.status !== "CANCELLED") bucket.value += Number(quote.estimatedPrice ?? 0);
    }
    for (const event of events) {
      if (event.eventType !== "page_view") continue;
      const bucket = trendMap.get(dayKey(event.createdAt));
      if (bucket) bucket.pageViews += 1;
    }

    const cityTotals = new Map();
    const suburbTotals = new Map();
    for (const quote of quotes) {
      const city = quote.city?.trim() || "Unspecified";
      const value = Number(quote.estimatedPrice ?? 0);
      const cityRow = cityTotals.get(city) ?? { city, count: 0, value: 0 };
      cityRow.count += 1;
      cityRow.value += value;
      cityTotals.set(city, cityRow);

      const suburb = quote.suburb?.trim() || "Unknown area";
      const key = `${city}|${suburb}`;
      const suburbRow = suburbTotals.get(key) ?? { city, suburb, count: 0, value: 0 };
      suburbRow.count += 1;
      suburbRow.value += value;
      suburbTotals.set(key, suburbRow);
    }

    const btuCounts = new Map(BTU_BUCKETS.map((bucket) => [bucket.label, 0]));
    let unsized = 0;
    const modelTotals = new Map();
    let areaTotal = 0;
    let areaCount = 0;
    let sunCount = 0;
    let occupantsTotal = 0;
    let occupantsCount = 0;
    let applianceCount = 0;
    const areas = [];

    for (const quote of quotes) {
      const btu = effectiveBtu(quote);
      if (btu > 0) {
        const bucket = BTU_BUCKETS.find((item) => btu <= item.max) ?? BTU_BUCKETS[0];
        btuCounts.set(bucket.label, (btuCounts.get(bucket.label) ?? 0) + 1);
      } else {
        unsized += 1;
      }

      const model = quote.acUnit?.modelName || quote.brand?.trim() || "Not specified";
      modelTotals.set(model, (modelTotals.get(model) ?? 0) + 1);

      if (quote.calculatedArea > 0) {
        areaTotal += quote.calculatedArea;
        areaCount += 1;
        areas.push(quote.calculatedArea);
      }
      if (quote.sunExposure) sunCount += 1;
      if (quote.occupantsCount > 0) {
        occupantsTotal += quote.occupantsCount;
        occupantsCount += 1;
      }
      if (quote.hasAppliances) applianceCount += 1;
    }
    const sizedTotal = quotes.length - unsized;

    const arEvents = events.filter((event) => event.eventType === "ar_model_launched");
    const arDevices = new Map();
    const arSources = new Map();
    for (const event of arEvents) {
      const device = event.device || "unknown";
      arDevices.set(device, (arDevices.get(device) ?? 0) + 1);
      const source = String(event.metadata?.source || "unknown");
      arSources.set(source, (arSources.get(source) ?? 0) + 1);
    }

    const trackedSessions = new Set(events.map((event) => event.sessionId).filter(Boolean));
    const arSessions = new Set(arEvents.map((event) => event.sessionId).filter(Boolean));
    const quoteSessions = new Set(quotes.map((quote) => quote.sessionId).filter(Boolean));
    const arQuotedSessions = [...quoteSessions].filter((session) => arSessions.has(session)).length;
    const otherSessions = [...trackedSessions].filter((session) => !arSessions.has(session));
    const otherQuotedSessions = [...quoteSessions].filter((session) => !arSessions.has(session)).length;
    const arQuoteRate = percent(arQuotedSessions, arSessions.size);
    const otherQuoteRate = percent(otherQuotedSessions, otherSessions.length);

    const pageViews = events.filter((event) => event.eventType === "page_view");
    const visitorSessions = new Set(pageViews.map((event) => event.sessionId).filter(Boolean));
    const pageTotals = new Map();
    const deviceTotals = new Map();
    const sourceTotals = new Map();
    for (const event of pageViews) {
      const path = event.path || "/";
      pageTotals.set(path, (pageTotals.get(path) ?? 0) + 1);
      const device = event.device || "unknown";
      deviceTotals.set(device, (deviceTotals.get(device) ?? 0) + 1);
      const source = sourceFromReferrer(event.metadata?.referrer);
      sourceTotals.set(source, (sourceTotals.get(source) ?? 0) + 1);
    }

    const devActive = Boolean(
      devSetting?.developerModeEnabled &&
        devSetting.developerModeExpiresAt &&
        devSetting.developerModeExpiresAt.getTime() > Date.now(),
    );

    res.json({
      range: { days, start: start.toISOString(), generatedAt: new Date().toISOString() },
      kpis: {
        quotes: quotes.length,
        previousQuotes: previousQuotes.length,
        quoteGrowth: growth(quotes.length, previousQuotes.length),
        pipelineValue: Number(pipelineValue.toFixed(2)),
        pipelineGrowth: growth(pipelineValue, previousPipeline),
        completedValue: Number(completedValue.toFixed(2)),
        averageQuote: quotes.length ? Number((pipelineValue / quotes.length).toFixed(2)) : 0,
        calculations,
        dispatches,
        conversionRate,
        quoteRequestRate: percent(quotes.length, calculations),
        pageViews: pageViews.length,
        previousPageViews,
        pageViewGrowth: growth(pageViews.length, previousPageViews),
        uniqueVisitors: visitorSessions.size,
      },
      statusBreakdown,
      trend: [...trendMap.values()].map((row) => ({
        ...row,
        value: Number(row.value.toFixed(2)),
      })),
      geography: {
        cities: [...cityTotals.values()]
          .sort((a, b) => b.count - a.count || b.value - a.value)
          .slice(0, 8)
          .map((row) => ({ ...row, value: Number(row.value.toFixed(2)) })),
        suburbs: [...suburbTotals.values()]
          .sort((a, b) => b.count - a.count || b.value - a.value)
          .slice(0, 10)
          .map((row) => ({ ...row, value: Number(row.value.toFixed(2)) })),
      },
      btu: {
        buckets: BTU_BUCKETS.map((bucket) => ({
          label: bucket.label,
          count: btuCounts.get(bucket.label) ?? 0,
          share: percent(btuCounts.get(bucket.label) ?? 0, sizedTotal),
        })),
        unsized,
        models: [...modelTotals.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([model, count]) => ({ model, count })),
      },
      roomPatterns: {
        averageArea: areaCount ? Number((areaTotal / areaCount).toFixed(1)) : 0,
        medianArea: median(areas),
        sunExposureRate: percent(sunCount, quotes.length),
        averageOccupants: occupantsCount
          ? Number((occupantsTotal / occupantsCount).toFixed(1))
          : 0,
        applianceRate: percent(applianceCount, quotes.length),
      },
      ar: {
        modalViews: events.filter((event) => event.eventType === "ar_modal_viewed").length,
        launches: arEvents.length,
        devices: [...arDevices.entries()].map(([device, count]) => ({ device, count })),
        sources: [...arSources.entries()].map(([source, count]) => ({ source, count })),
        sessions: arSessions.size,
        quotedSessions: arQuotedSessions,
        quoteRate: arQuoteRate,
        otherSessions: otherSessions.length,
        otherQuoteRate,
        conversionLift:
          arQuoteRate !== null && otherQuoteRate !== null
            ? Number((arQuoteRate - otherQuoteRate).toFixed(1))
            : null,
      },
      traffic: {
        pageViews: pageViews.length,
        uniqueVisitors: visitorSessions.size,
        pages: [...pageTotals.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([path, count]) => ({ path, count })),
        devices: [...deviceTotals.entries()].map(([device, count]) => ({ device, count })),
        sources: [...sourceTotals.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([source, count]) => ({ source, count })),
      },
      operations: {
        developerMode: {
          enabled: devActive,
          expiresAt: devActive ? devSetting.developerModeExpiresAt?.toISOString() : null,
          approvedBy: devApproval?.user?.email ?? null,
          approvedAt: devApproval?.createdAt?.toISOString() ?? null,
        },
        pendingReviews,
        audit,
      },
      system: {
        api: getApiMetrics(),
        databaseMs: dbLatencyMs,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
