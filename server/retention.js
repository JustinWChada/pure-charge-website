import { prisma } from "./db.js";

const DAY_MS = 86_400_000;
const RETENTION_DAYS = 365;
const SETTING_KEY = "retention_last_run";

export async function archiveUnconvertedQuotes({ force = false } = {}) {
  if (!force) {
    const lastRun = await prisma.systemSetting.findUnique({ where: { key: SETTING_KEY } });
    if (lastRun?.value) {
      const elapsed = Date.now() - new Date(lastRun.value).getTime();
      if (Number.isFinite(elapsed) && elapsed < DAY_MS) {
        return { skipped: true, archived: 0 };
      }
    }
  }

  const cutoff = new Date(Date.now() - RETENTION_DAYS * DAY_MS);
  const result = await prisma.quoteRequest.updateMany({
    where: {
      createdAt: { lt: cutoff },
      status: { not: "COMPLETED" },
      anonymizedAt: null,
    },
    data: {
      customerName: "Archived",
      customerPhone: "Archived",
      suburb: null,
      sessionId: null,
      notes: "",
      anonymizedAt: new Date(),
    },
  });

  await prisma.systemSetting.upsert({
    where: { key: SETTING_KEY },
    update: { value: new Date().toISOString() },
    create: { key: SETTING_KEY, value: new Date().toISOString() },
  });

  if (result.count > 0) {
    await prisma.auditLog.create({
      data: {
        action: "system.data_retention",
        details: { archivedQuotes: result.count, cutoff: cutoff.toISOString() },
      },
    });
  }

  return { skipped: false, archived: result.count, cutoff };
}

export function startRetentionSchedule() {
  archiveUnconvertedQuotes().catch((error) => {
    console.error("Data retention check failed:", error.message);
  });
  const timer = setInterval(() => {
    archiveUnconvertedQuotes().catch((error) => {
      console.error("Data retention check failed:", error.message);
    });
  }, DAY_MS);
  timer.unref?.();
  return timer;
}
