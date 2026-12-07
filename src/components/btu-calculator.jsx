import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";

import { Button } from "@/components/button";
import { LegalConsent } from "@/components/legal-consent";
import { api } from "@/lib/api";
import { getAnalyticsSessionId, trackEvent } from "@/lib/analytics";
import { hasConsent } from "@/lib/consent";
import { useContacts, useSiteContent } from "@/lib/content";

const inputClass =
  "w-full rounded-lg border border-input bg-background px-4 py-2.5 text-foreground outline-none transition focus:border-primary";

export function BtuCalculator({ onOpenAr }) {
  const { acUnits } = useSiteContent();
  const contacts = useContacts();
  const [length, setLength] = useState(4);
  const [width, setWidth] = useState(4);
  const [sun, setSun] = useState(false);
  const [occupants, setOccupants] = useState(2);
  const [appliances, setAppliances] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Harare");
  const [suburb, setSuburb] = useState("");
  const [consent, setConsent] = useState(false);
  const [saved, setSaved] = useState(false);
  const [sizeTouched, setSizeTouched] = useState(false);
  const calculationTracked = useRef(false);

  const quote = useMemo(() => {
    const area = (Number(length) || 0) * (Number(width) || 0);
    let btu = area * 500;
    if (sun) btu *= 1.15;
    if (occupants > 2) btu += (occupants - 2) * 400;
    if (appliances) btu += 1000;
    const calculatedBtu = Math.round(btu);
    const sorted = [...acUnits].sort((a, b) => a.btuRating - b.btuRating);
    const unit = sorted.find((item) => item.btuRating >= calculatedBtu) ?? sorted[sorted.length - 1];
    return {
      area,
      calculatedBtu,
      unit,
      total: unit ? unit.priceUsd + unit.installationFee : 0,
    };
  }, [length, width, sun, occupants, appliances, acUnits]);

  const canSend = Boolean(
    name.trim() && phone.trim() && city.trim() && suburb.trim() && quote.unit && consent,
  );

  function trackCalculation() {
    if (calculationTracked.current || !quote.unit) return;
    calculationTracked.current = true;
    trackEvent("btu_calculated", {
      city,
      suburb,
      metadata: {
        area: Number(quote.area.toFixed(1)),
        calculatedBtu: quote.calculatedBtu,
        recommendedBtu: quote.unit.btuRating,
        sunExposure: sun,
        occupants: Number(occupants),
        appliances,
      },
    });
  }

  useEffect(() => {
    if (!sizeTouched) return undefined;
    const timer = setTimeout(trackCalculation, 1200);
    return () => clearTimeout(timer);
  }, [
    sizeTouched,
    length,
    width,
    sun,
    occupants,
    appliances,
    city,
    suburb,
    quote.area,
    quote.calculatedBtu,
    quote.unit,
  ]);

  function markSizeTouched() {
    setSizeTouched(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!canSend) return;
    const message = [
      "*PureCharge Instant Quote Request*",
      "",
      `Name: ${name}`,
      `City: ${city}`,
      `Suburb: ${suburb}`,
      `Phone: ${phone}`,
      `Room dimensions: ${length}m x ${width}m (${quote.area.toFixed(1)} m²)`,
      `Direct sun: ${sun ? "Yes (+15%)" : "No"}`,
      `Occupants: ${occupants}`,
      `Heavy appliances: ${appliances ? "Yes (+1000 BTU)" : "No"}`,
      `Required cooling: ~${quote.calculatedBtu.toLocaleString()} BTU`,
      "",
      `Recommended unit: ${quote.unit.modelName}`,
      `Unit price: $${quote.unit.priceUsd}`,
      `Standard fitment: $${quote.unit.installationFee}`,
      `Total estimate: $${quote.total}`,
      "",
      "Please confirm availability and a booking slot.",
    ].join("\n");

    trackCalculation();
    trackEvent("whatsapp_quote_dispatched", {
      city,
      suburb,
      metadata: {
        calculatedBtu: quote.calculatedBtu,
        estimatedPrice: quote.total,
        modelName: quote.unit.modelName,
      },
    });
    window.open(
      `https://wa.me/${contacts.whatsApp}?text=${encodeURIComponent(message)}`,
      "_blank",
    );
    api("/quotes/instant", {
      method: "POST",
      body: JSON.stringify({
        name,
        phone,
        city,
        suburb,
        consent: true,
        sessionId: hasConsent("analytics") ? getAnalyticsSessionId() : undefined,
        roomLength: Number(length),
        roomWidth: Number(width),
        sunExposure: sun,
        occupants: Number(occupants),
        appliances,
      }),
    })
      .then(() => setSaved(true))
      .catch(() => {});
  }

  return (
    <section className="section-band" id="calculator">
      <div className="section-inner">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Instant sizing</p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-foreground md:text-4xl">
              Find the right cooling in seconds.
            </h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Calibrated for Zimbabwean homes: 500 BTU per m², adjusted for direct sun, occupancy and
              appliances. No guesswork, no showroom visit required.
            </p>
          </div>
          {onOpenAr && (
            <Button type="button" variant="outline" onClick={() => onOpenAr(quote.unit)}>
              Try AR wall view
            </Button>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid gap-6 rounded-2xl border border-border bg-card p-6 shadow-lg lg:grid-cols-[1.1fr_1fr] lg:p-8"
        >
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Room length (m)
                </span>
                <input
                  type="number"
                  min="1"
                  max="60"
                  step="0.1"
                  value={length}
                  onChange={(event) => {
                    setLength(event.target.value);
                    markSizeTouched();
                  }}
                  className={inputClass}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Room width (m)
                </span>
                <input
                  type="number"
                  min="1"
                  max="60"
                  step="0.1"
                  value={width}
                  onChange={(event) => {
                    setWidth(event.target.value);
                    markSizeTouched();
                  }}
                  className={inputClass}
                  required
                />
              </label>
            </div>

            <label className="flex items-center justify-between rounded-lg border border-border bg-muted/60 px-4 py-3">
              <span className="text-sm font-medium text-foreground">
                Direct sun / uninsulated roof <em className="font-normal text-muted-foreground">(+15%)</em>
              </span>
              <input
                type="checkbox"
                checked={sun}
                onChange={(event) => {
                  setSun(event.target.checked);
                  markSizeTouched();
                }}
                className="h-5 w-5 accent-primary"
              />
            </label>

            <label className="flex items-center justify-between rounded-lg border border-border bg-muted/60 px-4 py-3">
              <span className="text-sm font-medium text-foreground">
                Heavy appliances or office equipment <em className="font-normal text-muted-foreground">(+1000 BTU)</em>
              </span>
              <input
                type="checkbox"
                checked={appliances}
                onChange={(event) => {
                  setAppliances(event.target.checked);
                  markSizeTouched();
                }}
                className="h-5 w-5 accent-primary"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Typical occupants
              </span>
              <input
                type="number"
                min="1"
                max="40"
                value={occupants}
                onChange={(event) => {
                  setOccupants(Number(event.target.value) || 1);
                  markSizeTouched();
                }}
                className={inputClass}
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Your name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Tendai M."
                  className={inputClass}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Phone / WhatsApp
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="0783 081 068"
                  className={inputClass}
                  required
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  City / town
                </span>
                <input
                  type="text"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="e.g. Harare"
                  className={inputClass}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Suburb / area
                </span>
                <input
                  type="text"
                  value={suburb}
                  onChange={(event) => setSuburb(event.target.value)}
                  placeholder="e.g. Borrowdale"
                  className={inputClass}
                  required
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col rounded-xl border border-border bg-muted/40 p-5">
            <div className="space-y-4">
              <div className="border-b border-border pb-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Room area
                </span>
                <p className="text-2xl font-bold text-foreground">{quote.area.toFixed(1)} m²</p>
              </div>
              <div className="border-b border-border pb-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Required cooling
                </span>
                <p className="text-2xl font-bold text-primary">
                  {quote.calculatedBtu.toLocaleString()} BTU
                </p>
              </div>
              {quote.unit && (
                <>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Recommended unit
                    </span>
                    <p className="text-base font-semibold text-secondary-foreground">
                      {quote.unit.modelName}
                    </p>
                  </div>
                  <div className="space-y-1.5 rounded-lg bg-card p-3.5 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>AC unit price</span>
                      <span className="font-semibold text-foreground">${quote.unit.priceUsd}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Standard installation</span>
                      <span className="font-semibold text-foreground">
                        ${quote.unit.installationFee}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-1.5 text-base font-bold text-foreground">
                      <span>Total estimate</span>
                      <span className="text-primary">${quote.total}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="mt-4">
              <LegalConsent
                compact
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                purpose="to size my room and respond to this quote request"
              />
            </div>

            <Button
              type="submit"
              variant="secondary"
              className="mt-6 w-full"
              size="lg"
              disabled={!canSend}
            >
              <MessageCircle size={17} /> Send quote via WhatsApp
            </Button>
            {saved && (
              <p className="mt-3 flex items-center gap-2 text-sm font-medium text-secondary-foreground">
                <CheckCircle2 size={15} /> Quote saved. Our team will follow up.
              </p>
            )}
            {!canSend && (
              <p className="mt-3 text-xs text-muted-foreground">
                Add your name, phone, city and suburb, then accept the privacy terms to send the
                estimate.
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
