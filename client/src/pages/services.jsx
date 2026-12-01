import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/button";
import { PageHeading, QuoteCallout, usePageMeta } from "@/components/site-shell";
import { SiteImage } from "@/components/site-image";
import { useSettings, useSiteContent } from "@/lib/content";
import { getIcon } from "@/lib/icons";

export function ServicesPage() {
  const { services } = useSiteContent();
  const settings = useSettings();
  usePageMeta(
    "Services | PureCharge Climate Systems",
    "AC supply, installation, repairs, and preventative maintenance across Greater Harare.",
  );

  return (
    <>
      <section className="page-intro">
        <div className="content-width">
          <PageHeading path="/services" />
          <div className="intro-note">
            <span className="note-icon">
              <Sparkles size={18} />
            </span>
            <p>{settings.services_intro_note}</p>
          </div>
        </div>
      </section>
      <section className="page-section">
        <div className="content-width service-detail-list">
          {services.map((service) => {
            const Icon = getIcon(service.icon);
            return (
              <article className="service-detail" key={service.id}>
                <div className="service-detail-photo">
                  <SiteImage
                    src={service.image_url}
                    alt={`${service.title}: an African technician working on an air conditioning system`}
                  />
                </div>
                <div className="service-detail-copy">
                  <p className="eyebrow">
                    {service.number} · {service.label}
                  </p>
                  <h2>{service.title}</h2>
                  <p>{service.description}</p>
                  <div className="service-detail-note">
                    <Icon size={18} />
                    <span>{service.detail}</span>
                  </div>
                  <Button asChild variant="outline">
                    <Link to="/contact">
                      Ask about this service <ArrowRight size={16} />
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
        <p className="service-photo-credits" id="photo-credits">
          Service photography: {" "}
          <a
            href="https://commons.wikimedia.org/wiki/File:Air_Conditioners.jpg"
            target="_blank"
            rel="noreferrer"
          >
            Eliomak Consults &amp; Engineering Ltd
          </a>
          ; {" "}
          <a
            href="https://commons.wikimedia.org/wiki/File:Eliomak_Consults.jpg"
            target="_blank"
            rel="noreferrer"
          >
            Eliomak Consults &amp; Engineering Ltd
          </a>
          ; and {" "}
          <a
            href="https://commons.wikimedia.org/wiki/File:Air_conditioner_repair,_Nigeria.jpg"
            target="_blank"
            rel="noreferrer"
          >
            Adeboy10
          </a>
          . Licensed under {" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noreferrer"
          >
            CC BY-SA 4.0
          </a>
          . Images resized for display.
        </p>
      </section>
      <QuoteCallout />
    </>
  );
}
