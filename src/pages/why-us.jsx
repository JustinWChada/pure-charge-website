import { BadgeCheck } from "lucide-react";

import { PageHeading, QuoteCallout, usePageMeta } from "@/components/site-shell";
import { ReviewSection } from "@/components/review-section";
import { SiteImage } from "@/components/site-image";
import { useSiteContent } from "@/lib/content";
import { getIcon } from "@/lib/icons";

export function WhyUsPage() {
  const { trustReasons } = useSiteContent();
  usePageMeta(
    "Why Choose PureCharge | AC Specialists in Harare",
    "Measured sizing, certified installation, and local aftercare built for Harare heat, dust, and load shedding. Meet the team behind the work.",
  );

  return (
    <>
      <section className="page-intro">
        <div className="content-width">
          <PageHeading path="/why-us" />
        </div>
      </section>
      <section className="page-section trust-section">
        <div className="content-width trust-layout">
          <div className="trust-photo">
            <SiteImage
              src="/images/purecharge-technician.jpg"
              alt="PureCharge technician carrying out a professional air conditioning service"
            />
            <span className="trust-photo-caption">
              <BadgeCheck size={17} /> Harare climate specialists
            </span>
          </div>
          <div className="trust-items">
            {trustReasons.map((reason, index) => {
              const Icon = getIcon(reason.icon);
              return (
                <article className="trust-item" key={reason.id}>
                  <span className="trust-index">0{index + 1}</span>
                  <span className="trust-icon">
                    <Icon size={19} />
                  </span>
                  <div>
                    <h2>{reason.title}</h2>
                    <p>{reason.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <ReviewSection />
      <QuoteCallout />
    </>
  );
}
