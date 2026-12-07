import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { formLimiter } from "../limits.js";
import { consentEvidence, consentField } from "../legal.js";

const router = Router();

const quoteSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  phone: z.string().trim().min(5, "Phone number is required").max(40),
  city: z.string().trim().max(120).optional().default(""),
  area: z.string().trim().min(1, "Area is required").max(120),
  service: z.string().trim().max(120).optional().default(""),
  brand: z.string().trim().max(120).optional().default(""),
  capacity: z.string().trim().max(120).optional().default(""),
  notes: z.string().trim().max(2000).optional().default(""),
  sessionId: z.string().trim().max(80).optional().default(""),
  consent: consentField,
});

const instantSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  phone: z.string().trim().min(5, "Phone number is required").max(40),
  city: z.string().trim().max(120).optional().default(""),
  suburb: z.string().trim().min(1, "Suburb is required").max(120),
  sessionId: z.string().trim().max(80).optional().default(""),
  roomLength: z.coerce.number().min(0.5).max(60),
  roomWidth: z.coerce.number().min(0.5).max(60),
  sunExposure: z.coerce.boolean().optional().default(false),
  occupants: z.coerce.number().int().min(1).max(40).optional().default(2),
  appliances: z.coerce.boolean().optional().default(false),
  consent: consentField,
});

// Harare sizing: 500 BTU/m², +15% sun, +400 BTU per person over 2, +1000 appliances.
export function calculateCooling({ roomLength, roomWidth, sunExposure, occupants, appliances }) {
  const area = roomLength * roomWidth;
  let btu = area * 500;
  if (sunExposure) btu *= 1.15;
  if (occupants > 2) btu += (occupants - 2) * 400;
  if (appliances) btu += 1000;
  return { area, btu: Math.round(btu) };
}

router.post("/quotes", formLimiter, async (req, res, next) => {
  const parsed = quoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: "Please check the form.", issues: parsed.error.flatten().fieldErrors });
    return;
  }
  const { name, phone, city, area, service, brand, capacity, notes, sessionId } = parsed.data;
  try {
    const quote = await prisma.quoteRequest.create({
      data: {
        customerName: name,
        customerPhone: phone,
        city: city || null,
        suburb: area,
        sessionId: sessionId || null,
        service,
        brand,
        capacity,
        notes,
        ...consentEvidence(),
      },
      select: { id: true },
    });
    res.status(201).json({ id: quote.id, ok: true });
  } catch (error) {
    next(error);
  }
});

router.post("/quotes/instant", formLimiter, async (req, res, next) => {
  const parsed = instantSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Please check the quote form.",
      issues: parsed.error.flatten().fieldErrors,
    });
    return;
  }
  const {
    name,
    phone,
    city,
    suburb,
    sessionId,
    roomLength,
    roomWidth,
    sunExposure,
    occupants,
    appliances,
  } = parsed.data;

  try {
    const units = await prisma.acUnit.findMany({
      where: { isAvailable: true },
      orderBy: { btuRating: "asc" },
    });
    if (units.length === 0) {
      res.status(503).json({ error: "Pricing is not available right now." });
      return;
    }

    const { area, btu } = calculateCooling({
      roomLength,
      roomWidth,
      sunExposure,
      occupants,
      appliances,
    });
    const unit = units.find((u) => u.btuRating >= btu) ?? units[units.length - 1];
    const estimatedPrice = Number(unit.priceUsd) + Number(unit.installationFee);

    const quote = await prisma.quoteRequest.create({
      data: {
        customerName: name,
        customerPhone: phone,
        city: city || null,
        suburb,
        sessionId: sessionId || null,
        roomLength,
        roomWidth,
        calculatedArea: Number(area.toFixed(1)),
        sunExposure,
        occupantsCount: occupants,
        hasAppliances: appliances,
        calculatedBtu: btu,
        estimatedPrice,
        service: "Instant BTU quote",
        capacity: `${unit.btuRating.toLocaleString()} BTU`,
        notes: appliances ? "Includes heavy appliance load (+1000 BTU)." : "",
        status: "DISPATCHED_WHATSAPP",
        acUnitId: unit.id,
        ...consentEvidence(),
      },
      select: { id: true },
    });

    res.status(201).json({
      id: quote.id,
      area: Number(area.toFixed(1)),
      calculatedBtu: btu,
      estimatedPrice,
      unit: {
        id: unit.id,
        modelName: unit.modelName,
        btuRating: unit.btuRating,
        priceUsd: Number(unit.priceUsd),
        installationFee: Number(unit.installationFee),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
