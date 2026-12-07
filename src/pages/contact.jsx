import { ArrowUpRight, MapPin } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { Button } from "@/components/button";
import { QuoteForm } from "@/components/quote-form";
import { PageHeading, usePageMeta } from "@/components/site-shell";
import { useContacts } from "@/lib/content";

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const contacts = useContacts();
  usePageMeta(
    "Contact PureCharge | AC Quotes in Harare",
    "Request an air conditioning quote, ask about a unit, or book a repair in Harare. Reach PureCharge by phone or WhatsApp six days a week.",
  );

  return (
    <>
      <section className="page-intro contact-intro">
        <div className="content-width">
          <PageHeading path="/contact" />
        </div>
      </section>
      <section className="page-section contact-section">
        <div className="content-width contact-layout">
          <div className="contact-details">
            <div className="contact-info-block">
              <span className="contact-info-icon">
                <span className="phone-mark" aria-hidden="true">
                  +263
                </span>
              </span>
              <div>
                <h2>Call our team</h2>
                <a href={`tel:${contacts.primaryPhone.replaceAll(" ", "")}`}>
                  {contacts.primaryPhone}
                </a>
                <a href={`tel:${contacts.secondaryPhone.replaceAll(" ", "")}`}>
                  {contacts.secondaryPhone}
                </a>
              </div>
            </div>
            <div className="contact-info-block">
              <span className="contact-info-icon green">
                <MapPin size={20} />
              </span>
              <div>
                <h2>Service area</h2>
                <p>{contacts.serviceArea}</p>
              </div>
            </div>
            <div className="contact-whatsapp">
              <p className="eyebrow">Prefer messaging?</p>
              <h2>We’re one message away.</h2>
              <p>Chat directly with our team on WhatsApp.</p>
              <Button asChild variant="secondary">
                <a href={`https://wa.me/${contacts.whatsApp}`} target="_blank" rel="noreferrer">
                  Chat on WhatsApp <ArrowUpRight size={16} />
                </a>
              </Button>
            </div>
            <p className="contact-hours">
              <span />
              <span>{contacts.hoursNote}</span>
            </p>
          </div>
          <div className="quote-form-panel">
            <div className="quote-form-heading">
              <p className="eyebrow">Get a tailored quote</p>
              <h2>Tell us what you need.</h2>
              <p>Share a few details and our team will get back to you with a quotation.</p>
            </div>
            <QuoteForm initialCapacity={searchParams.get("capacity") ?? undefined} />
          </div>
        </div>
      </section>
    </>
  );
}
