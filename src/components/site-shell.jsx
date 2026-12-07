import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, MessageCircle, Phone, X } from "lucide-react";

import { Button } from "@/components/button";
import { ArProvider } from "@/components/ar-viewer";
import { CookieConsentBanner } from "@/components/cookie-consent-banner";
import { SiteImage } from "@/components/site-image";
import { useContacts, useSettings, useSiteContent } from "@/lib/content";
import { trackPageView } from "@/lib/analytics";
import { hasConsent, openCookieSettings, subscribeConsent } from "@/lib/consent";

const navigation = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Pricing", to: "/pricing" },
  { label: "Why PureCharge", to: "/why-us" },
  { label: "Tips & Advice", to: "/tips" },
  { label: "FAQs", to: "/faqs" },
  { label: "Gallery", to: "/gallery" },
];

const footerLinks = [
  ...navigation.slice(1),
  { label: "Brands", to: "/brands" },
  { label: "Contact", to: "/contact" },
];

function setMeta(attribute, key, content) {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

export function usePageMeta(title, description, options = {}) {
  const { canonical, image, imageAlt, type = "website" } = options;
  useEffect(() => {
    document.title = title;
    if (description) {
      setMeta("name", "description", description);
      setMeta("property", "og:description", description);
      setMeta("name", "twitter:description", description);
    }
    setMeta("property", "og:locale", "en_ZW");
    setMeta("property", "og:title", title);
    setMeta("property", "og:type", type);

    const imageUrl = image ?? `${window.location.origin}/images/purecharge-service-residential.jpg`;
    setMeta("property", "og:image", imageUrl);
    setMeta("name", "twitter:image", imageUrl);
    if (imageAlt) {
      setMeta("property", "og:image:alt", imageAlt);
      setMeta("name", "twitter:image:alt", imageAlt);
    }
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);

    const url = canonical ?? `${window.location.origin}${window.location.pathname}`;
    setMeta("property", "og:url", url);

    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", url);
  }, [title, description, canonical, image, imageAlt, type]);
}

export function useJsonLd(id, data) {
  useEffect(() => {
    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = id;
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
    return () => {
      document.getElementById(id)?.remove();
    };
  }, [id, data]);
}

function ExternalAnalytics({ settings }) {
  const plausibleDomain = settings.plausible_domain;
  const umamiScript = settings.umami_script_url;
  const umamiWebsite = settings.umami_website_id;
  const [allowed, setAllowed] = useState(() => hasConsent("analytics"));

  useEffect(() => subscribeConsent((consent) => setAllowed(Boolean(consent.analytics))), []);

  useEffect(() => {
    if (!allowed) {
      document.getElementById("plausible-analytics")?.remove();
      document.getElementById("umami-analytics")?.remove();
      window.plausible = undefined;
      window.umami = undefined;
      return;
    }
    if (plausibleDomain && !document.getElementById("plausible-analytics")) {
      const script = document.createElement("script");
      script.id = "plausible-analytics";
      script.defer = true;
      script.dataset.domain = plausibleDomain;
      script.src = "https://plausible.io/js/script.js";
      document.head.appendChild(script);
    }
    if (
      umamiScript &&
      umamiWebsite &&
      !document.getElementById("umami-analytics") &&
      /^https:\/\//.test(umamiScript)
    ) {
      const script = document.createElement("script");
      script.id = "umami-analytics";
      script.defer = true;
      script.dataset.websiteId = umamiWebsite;
      script.src = umamiScript;
      document.head.appendChild(script);
    }
  }, [allowed, plausibleDomain, umamiScript, umamiWebsite]);

  return null;
}

export function SiteShell({ children }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const settings = useSettings();
  const contacts = useContacts();
  const dpoEmail = settings.dpo_email || "dpo@purecharge.co.zw";
  const analyticsAllowed = useRef(hasConsent("analytics"));

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  useEffect(
    () =>
      subscribeConsent((consent) => {
        if (consent.analytics && !analyticsAllowed.current) trackPageView(pathname);
        analyticsAllowed.current = Boolean(consent.analytics);
      }),
    [pathname],
  );

  return (
    <ArProvider>
      <ExternalAnalytics settings={settings} />
      <div className="site-frame">
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand-lockup" to="/">
            {settings.logo_url ? (
              <SiteImage className="brand-image" src={settings.logo_url} alt="PureCharge" />
            ) : (
              <span className="brand-text">PureCharge</span>
            )}
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={pathname === item.to ? "nav-link active" : "nav-link"}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button asChild className="header-quote">
            <Link to="/contact">
              Get a quote <ArrowUpRight size={15} />
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </Button>
        </div>
        {menuOpen && (
          <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={pathname === item.to ? "mobile-nav-link active" : "mobile-nav-link"}
              >
                {item.label}
                <ArrowUpRight size={15} />
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link className="brand-lockup footer-lockup" to="/">
              {settings.logo_url ? (
                <SiteImage className="brand-image" src={settings.logo_url} alt="PureCharge" />
              ) : (
                <span className="brand-text">PureCharge</span>
              )}
            </Link>
            <p>{settings.footer_tagline}</p>
            <span className="service-area-tag">
              <span /> Serving {contacts.serviceAreaShort}
            </span>
          </div>
          <div className="footer-column">
            <h2>Explore</h2>
            {footerLinks.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
          </div>
          <div className="footer-column">
            <h2>Contact</h2>
            <span>Harare, Zimbabwe</span>
            <a href={`tel:${contacts.primaryPhone.replaceAll(" ", "")}`}>{contacts.primaryPhone}</a>
            <a href={`tel:${contacts.secondaryPhone.replaceAll(" ", "")}`}>
              {contacts.secondaryPhone}
            </a>
            <a href={`mailto:${dpoEmail}`}>DPO: {dpoEmail}</a>
            <span>Residential &amp; commercial</span>
          </div>
          <div className="footer-contact">
            <h2>{settings.footer_heading}</h2>
            <p>{settings.footer_text}</p>
            <Button asChild variant="secondary">
              <a href={`https://wa.me/${contacts.whatsApp}`} target="_blank" rel="noreferrer">
                <Phone size={16} /> Chat on WhatsApp
              </a>
            </Button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {settings.brand_name ?? "PureCharge Climate Systems"}</span>
          <div className="footer-legal-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
            <button type="button" onClick={openCookieSettings}>
              Cookie Settings
            </button>
            <Link to="/services#photo-credits">Photo credits</Link>
          </div>
          <span>Harare, Zimbabwe</span>
        </div>
      </footer>
      <CookieConsentBanner />
      <div className="mobile-contact-shortcuts" aria-label="Contact PureCharge">
        <Button asChild variant="outline" size="icon">
          <a href={`tel:${contacts.primaryPhone.replaceAll(" ", "")}`} aria-label="Call PureCharge">
            <Phone size={18} />
          </a>
        </Button>
        <Button asChild size="icon">
          <a
            href={`https://wa.me/${contacts.whatsApp}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
          >
            <MessageCircle size={18} />
          </a>
        </Button>
      </div>
      </div>
    </ArProvider>
  );
}

export function PageHeading({ path }) {
  const { pageHeaders } = useSiteContent();
  const header = pageHeaders[path];
  if (!header) return null;
  return (
    <div className="page-heading">
      <p className="eyebrow">{header.eyebrow}</p>
      <h1>{header.title}</h1>
      <p>{header.text}</p>
    </div>
  );
}

export function QuoteCallout() {
  return (
    <section className="quote-callout">
      <div>
        <p className="eyebrow">A good place to start</p>
        <h2>Let’s find the right cooling for your space.</h2>
        <p>
          Share a few details about your room or building and our Harare team will get back to you.
        </p>
      </div>
      <Button asChild variant="secondary">
        <Link to="/contact">
          Request a quotation <ArrowUpRight size={16} />
        </Link>
      </Button>
    </section>
  );
}
