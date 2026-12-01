import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, MessageCircle, Phone, X } from "lucide-react";

import { Button } from "@/components/button";
import { SiteImage } from "@/components/site-image";
import { useContacts, useSettings, useSiteContent } from "@/lib/content";

const navigation = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Brands", to: "/brands" },
  { label: "Pricing", to: "/pricing" },
  { label: "Why PureCharge", to: "/why-us" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
];

export function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title;
    if (!description) return;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", description);
  }, [title, description]);
}

export function SiteShell({ children }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const settings = useSettings();
  const contacts = useContacts();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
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
            {navigation.slice(1, 6).map((item) => (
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
          <Link to="/services#photo-credits">Photo credits</Link>
          <span>Harare, Zimbabwe</span>
        </div>
      </footer>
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
