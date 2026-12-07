import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  MapPin,
  Quote,
  ScanLine,
  ShieldCheck,
  Star,
  Wind,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/button";
import { useAr } from "@/components/ar-viewer";
import { BtuCalculator } from "@/components/btu-calculator";
import { FaqAccordion } from "@/components/faq-accordion";
import { PostCard } from "@/components/post-card";
import { QuoteCallout, usePageMeta } from "@/components/site-shell";
import { SiteImage } from "@/components/site-image";
import { useContacts, useSettings, useSiteContent } from "@/lib/content";

export function HomePage() {
  const settings = useSettings();
  const contacts = useContacts();
  const { services, acUnits, portfolio, testimonials, posts, faqs } = useSiteContent();
  const { openAr } = useAr();
  usePageMeta(
    "PureCharge Climate Systems | Air Conditioning in Harare",
    "Air conditioning supply, professional installation, repairs, and maintenance across Harare. Inverter units from $460, flat-rate installation, and local aftercare.",
  );

  const heroLines = (settings.home_hero_title ?? "").split("\n");
  const trustItems = [1, 2, 3, 4].map((index) => ({
    value: settings[`home_trust_${index}_value`],
    label: settings[`home_trust_${index}_label`],
  }));
  const processSteps = [1, 2, 3, 4].map((index) => ({
    title: settings[`home_process_${index}_title`],
    text: settings[`home_process_${index}_text`],
  }));
  const whyStats = [1, 2, 3].map((index) => ({
    value: settings[`home_why_stat_${index}_value`],
    label: settings[`home_why_stat_${index}_label`],
  }));
  const suburbs = (settings.service_area ?? "")
    .split(/,\s*|\s+and\s+/i)
    .map((item) => item.trim().replace(/\.$/, "").replace(/^./, (char) => char.toUpperCase()))
    .filter(Boolean);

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
            <Button type="button" variant="outline" size="lg" className="hero-secondary" onClick={() => openAr()}>
              Try AR wall view <ScanLine size={16} />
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

      <div className="trust-strip">
        {trustItems.map((item) => (
          <div className="trust-stat" key={item.label}>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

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

      <BtuCalculator onOpenAr={openAr} />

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
                <SiteImage src={service.imageUrl} alt="" />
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

      <section className="home-process">
        <div className="content-width">
          <div className="process-intro">
            <div>
              <p className="eyebrow">{settings.home_process_eyebrow}</p>
              <h2>{settings.home_process_title}</h2>
            </div>
            <p>{settings.home_process_text}</p>
          </div>
          <ol className="process-grid">
            {processSteps.map((step, index) => (
              <li className="process-step" key={step.title}>
                <span className="process-number">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="why-band">
        <div className="content-width why-grid">
          <div className="why-copy">
            <p className="eyebrow">{settings.home_why_eyebrow}</p>
            <h2>{settings.home_why_title}</h2>
            <p>{settings.home_why_text}</p>
            <Button asChild variant="secondary">
              <Link to="/why-us">
                Why customers choose us <ArrowUpRight size={15} />
              </Link>
            </Button>
          </div>
          <div className="why-stats">
            {whyStats.map((stat) => (
              <div key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-band home-pricing">
        <div className="section-inner">
          <div className="section-topline">
            <div>
              <p className="eyebrow">{settings.home_pricing_eyebrow}</p>
              <h2>{settings.home_pricing_title}</h2>
              <p className="section-lede">{settings.home_pricing_text}</p>
            </div>
            <Button asChild variant="outline">
              <Link to="/pricing">
                See full pricing <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
          <div className="price-snapshot-grid">
            {acUnits.map((unit) => (
              <Link className="price-snapshot-card" to={`/contact?capacity=${unit.btuRating}`} key={unit.id}>
                <span className="card-eyebrow">{unit.btuRating.toLocaleString()} BTU</span>
                <div className="price-snapshot-line">
                  <strong>${unit.priceUsd}</strong>
                  <span>unit</span>
                </div>
                <p>{unit.description}</p>
                <span className="price-snapshot-install">
                  + ${contacts.installationPrice} installation <ArrowUpRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="home-work">
        <div className="content-width">
          <div className="section-topline">
            <div>
              <p className="eyebrow">{settings.home_work_eyebrow}</p>
              <h2>{settings.home_work_title}</h2>
              <p className="section-lede">{settings.home_work_text}</p>
            </div>
            <Button asChild variant="outline">
              <Link to="/gallery">
                View the gallery <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
          <div className="work-strip">
            {portfolio.slice(0, 3).map((project, index) => (
              <Link className="work-card" to="/gallery" key={project.id}>
                <SiteImage src={project.mediaUrl} alt={project.alt} />
                <div>
                  <span className="work-number">0{index + 1}</span>
                  <h3>{project.title}</h3>
                  <p>{[project.suburb, project.description].filter(Boolean).join(" · ")}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-band home-testimonials">
        <div className="section-inner">
          <div className="section-topline">
            <div>
              <p className="eyebrow">{settings.reviews_eyebrow}</p>
              <h2>{settings.reviews_title}</h2>
              <p className="section-lede">{settings.rating_note}</p>
            </div>
            <Button asChild variant="outline">
              <Link to="/why-us#reviews">
                Read all reviews <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
          <div className="testimonial-strip">
            {testimonials.slice(0, 3).map((testimonial) => (
              <figure className="testimonial-card" key={testimonial.id}>
                <Quote size={22} />
                <blockquote>{testimonial.quote}</blockquote>
                <figcaption>
                  <span className="testimonial-initials">{testimonial.initials}</span>
                  <span>
                    <strong>{testimonial.name}</strong>
                    <small>{testimonial.area}</small>
                  </span>
                  <span className="testimonial-stars" aria-label="5 out of 5 stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={12} fill="currentColor" />
                    ))}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="home-tips">
        <div className="content-width">
          <div className="section-topline">
            <div>
              <p className="eyebrow">{settings.home_tips_eyebrow}</p>
              <h2>{settings.home_tips_title}</h2>
              <p className="section-lede">{settings.home_tips_text}</p>
            </div>
            <Button asChild variant="outline">
              <Link to="/tips">
                All tips &amp; advice <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
          <div className="post-grid">
            {posts.slice(0, 3).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </section>

      <section className="home-faq section-band">
        <div className="section-inner faq-preview-grid">
          <div>
            <p className="eyebrow">{settings.home_faq_eyebrow}</p>
            <h2>{settings.home_faq_title}</h2>
            <p className="section-lede">{settings.home_faq_text}</p>
            <Button asChild variant="outline" className="faq-preview-link">
              <Link to="/faqs">
                Browse all FAQs <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
          <FaqAccordion items={faqs.slice(0, 5)} defaultOpen={faqs[0]?.id ?? null} />
        </div>
      </section>

      <section className="home-areas">
        <div className="content-width">
          <p className="eyebrow">{settings.home_areas_eyebrow}</p>
          <h2>{settings.home_areas_title}</h2>
          <p className="section-lede">{settings.home_areas_text}</p>
          <div className="area-chips">
            {suburbs.map((suburb) => (
              <span key={suburb} className="area-chip">
                <MapPin size={13} /> {suburb}
              </span>
            ))}
          </div>
        </div>
      </section>

      <QuoteCallout />
    </>
  );
}
