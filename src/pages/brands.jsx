import { ArrowRight, CheckCircle2, Headset } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/button";
import { PageHeading, QuoteCallout, usePageMeta } from "@/components/site-shell";
import { useSiteContent } from "@/lib/content";

export function BrandsPage() {
  const { brands } = useSiteContent();
  usePageMeta(
    "Inverter AC Brands in Harare | PureCharge",
    "Compare inverter air conditioner brands supplied and installed in Harare, including Electro Master, with TCL, Hisense, LG, Samsung, and Daikin quoted on request.",
  );

  return (
    <>
      <section className="page-intro">
        <div className="content-width">
          <PageHeading path="/brands" />
        </div>
      </section>
      <section className="page-section">
        <div className="content-width">
          <div className="brand-grid">
            {brands.map((brand, index) => (
              <article className="brand-card" key={brand.id}>
                <div className={`brand-mark brand-mark-${index}`}>
                  <span>{brand.iconText}</span>
                  <span className="brand-label">{brand.label}</span>
                </div>
                <p className="eyebrow">{brand.badge}</p>
                <h2>{brand.name}</h2>
                <p>{brand.description}</p>
                <div className="brand-card-bottom">
                  <span>
                    <CheckCircle2 size={15} /> Inverter range
                  </span>
                  <Button asChild variant="outline">
                    <Link to="/contact">
                      Ask about availability <ArrowRight size={14} />
                    </Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
          <div className="brand-help">
            <span className="note-icon">
              <Headset size={19} />
            </span>
            <div>
              <h2>Not sure which brand to choose?</h2>
              <p>
                Tell us about your room, backup power, and budget. We’ll help you narrow down the
                options.
              </p>
            </div>
            <Button asChild>
              <Link to="/contact">
                Talk to our team <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <QuoteCallout />
    </>
  );
}
