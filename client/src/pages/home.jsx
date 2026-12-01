import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  ShieldCheck,
  Wind,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/button";
import { QuoteCallout, usePageMeta } from "@/components/site-shell";
import { SiteImage } from "@/components/site-image";
import { useContacts, useSettings, useSiteContent } from "@/lib/content";

export function HomePage() {
  const settings = useSettings();
  const contacts = useContacts();
  const { services } = useSiteContent();
  usePageMeta(
    "PureCharge Climate Systems | Air Conditioning in Harare",
    "Discover air conditioning supply, professional installation, repairs, and maintenance across Harare with PureCharge Climate Systems.",
  );

  const heroLines = (settings.home_hero_title ?? "").split("\n");

  return (
    <>
      <section className="home-hero">
        <SiteImage
          className="home-hero-image"
          src="/images/purecharge-technician.jpg"
          alt="A PureCharge technician carefully servicing a wall-mounted air conditioner"
          fetchPriority="high"
        />
        <div className="home-hero-shade" />
        <div className="home-hero-content">
          <span className="hero-location">
            <span /> {settings.home_hero_eyebrow}
          </span>
          <h1>
            {heroLines.map((line, index) => (
              <span key={line + index}>
                {line}
                {index < heroLines.length - 1 && <br />}
              </span>
            ))}
          </h1>
          <p>{settings.home_hero_text}</p>
          <div className="hero-actions">
            <Button asChild size="lg">
              <Link to="/contact">
                Get a free quotation <ArrowRight size={16} />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="hero-secondary">
              <a href={`https://wa.me/${contacts.whatsApp}`} target="_blank" rel="noreferrer">
                Chat on WhatsApp <ArrowUpRight size={16} />
              </a>
            </Button>
          </div>
          <div className="hero-proof">
            <span>
              <BadgeCheck size={16} /> {settings.home_proof_brand}
            </span>
            <span>
              <CheckCircle2 size={16} /> {settings.home_proof_installation}
            </span>
            <span>
              <Zap size={16} /> {settings.home_proof_response}
            </span>
          </div>
        </div>
        <a className="hero-scroll" href="#home-highlights">
          Explore PureCharge <ArrowRight size={15} />
        </a>
      </section>

      <section className="home-highlights" id="home-highlights">
        <div className="highlight-intro">
          <p className="eyebrow">{settings.home_highlights_eyebrow}</p>
          <h2>{settings.home_highlights_title}</h2>
          <p>{settings.home_highlights_text}</p>
        </div>
        <div className="highlight-links">
          <Link to="/services">
            <span className="highlight-icon">
              <Wind />
            </span>
            <span>
              <strong>{settings.home_highlight_1_title}</strong>
              <small>{settings.home_highlight_1_text}</small>
            </span>
            <ArrowUpRight size={17} />
          </Link>
          <Link to="/pricing">
            <span className="highlight-icon green">
              <CheckCircle2 />
            </span>
            <span>
              <strong>{settings.home_highlight_2_title}</strong>
              <small>{settings.home_highlight_2_text}</small>
            </span>
            <ArrowUpRight size={17} />
          </Link>
          <Link to="/why-us">
            <span className="highlight-icon cyan">
              <ShieldCheck />
            </span>
            <span>
              <strong>{settings.home_highlight_3_title}</strong>
              <small>{settings.home_highlight_3_text}</small>
            </span>
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      <section className="home-service-teaser section-band">
        <div className="section-inner">
          <div className="section-topline">
            <div>
              <p className="eyebrow">{settings.home_services_eyebrow}</p>
              <h2>{settings.home_services_title}</h2>
            </div>
            <Button asChild variant="outline">
              <Link to="/services">
                Explore our services <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
          <div className="service-grid">
            {services.map((service) => (
              <Link className="service-card" to="/services" key={service.id}>
                <SiteImage src={service.image_url} alt="" />
                <div className="service-card-copy">
                  <span className="service-number">
                    {service.number} / {service.label}
                  </span>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <span className="text-link">
                    Discover the service <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <QuoteCallout />
    </>
  );
}
