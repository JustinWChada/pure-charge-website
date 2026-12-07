import "dotenv/config";
import { prisma } from "../db.js";

try {
  const [{ db, version }] = await prisma.$queryRaw`
    select current_database() as db, version() as version
  `;
  console.log(`Connected to "${db}".`);
  console.log(version.split(" on ")[0]);

  const counts = {
    admin_users: await prisma.user.count(),
    user_invites: await prisma.userInvite.count(),
    audit_logs: await prisma.auditLog.count(),
    system_settings: await prisma.systemSetting.count(),
    ac_units: await prisma.acUnit.count(),
    quote_requests: await prisma.quoteRequest.count(),
    project_portfolio: await prisma.projectPortfolio.count(),
    services: await prisma.service.count(),
    brands: await prisma.brand.count(),
    testimonials: await prisma.testimonial.count(),
    trust_reasons: await prisma.trustReason.count(),
    page_headers: await prisma.pageHeader.count(),
    customer_reviews: await prisma.customerReview.count(),
  };
  for (const [table, count] of Object.entries(counts)) {
    console.log(`${table}: ${count} rows`);
  }
} catch (error) {
  console.error(`Database check failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
