import { ArrowRight, CheckCircle2, Wrench } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/button";
import { EquipmentGrid } from "@/components/equipment-grid";
import { PageHeading, QuoteCallout, usePageMeta } from "@/components/site-shell";
import { useContacts, useSettings } from "@/lib/content";

export function PricingPage() {
  const settings = useSettings();
  const contacts = useContacts();
  usePageMeta(
    "Pricing | PureCharge Climate Systems",
    "Inverter air conditioner prices and $90 standard installation across Harare.",
  );

  return (
    <>
      <section className="page-intro pricing-intro">
        <div className="content-width">
          <PageHeading path="/pricing" />
          <div className="pricing-context">
            <span>
              <CheckCircle2 size={17} /> VAT-inclusive unit prices
            </span>
            <span>
              <CheckCircle2 size={17} /> Installation priced separately
            </span>
          </div>
        </div>
      </section>
      <section className="page-section pricing-section">
        <div className="content-width">
          <EquipmentGrid />
          <div className="install-banner">
            <div className="install-banner-icon">
              <Wrench size={21} />
            </div>
            <div>
              <p className="eyebrow">{settings.install_eyebrow}</p>
              <h2>
                Standard installation · ${contacts.installationPrice} per unit
              </h2>
              <p>{settings.installation_note}</p>
            </div>
            <Button asChild variant="secondary">
              <Link to="/contact">
                Book an installation <ArrowRight size={16} />
              </Link>
            </Button>
          </div>
          <p className="pricing-disclaimer">{settings.pricing_disclaimer}</p>
        </div>
      </section>
      <QuoteCallout />
    </>
  );
}
