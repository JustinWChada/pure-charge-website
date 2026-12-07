import { useState } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/button";
import { LegalConsent } from "@/components/legal-consent";
import { api } from "@/lib/api";
import { getAnalyticsSessionId, trackEvent } from "@/lib/analytics";
import { hasConsent } from "@/lib/consent";
import { useContacts, useSiteContent } from "@/lib/content";

export function QuoteForm({ initialCapacity }) {
  const { acUnits } = useSiteContent();
  const contacts = useContacts();
  const [whatsAppLink, setWhatsAppLink] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const initialBtu = Number(initialCapacity);
  const defaultCapacity = acUnits.find((unit) => unit.btuRating === initialBtu);

  async function prepareRequest(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      city: String(data.get("city") ?? ""),
      area: String(data.get("area") ?? ""),
      service: String(data.get("service") ?? ""),
      brand: String(data.get("brand") ?? ""),
      capacity: String(data.get("capacity") ?? ""),
      notes: String(data.get("notes") ?? ""),
      consent: data.get("consent") === "on",
    };

    setStatus("sending");
    setError("");
    try {
      await api("/quotes", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          sessionId: hasConsent("analytics") ? getAnalyticsSessionId() : undefined,
        }),
      });
      trackEvent("quote_requested", {
        city: values.city,
        suburb: values.area,
        metadata: { service: values.service, capacity: values.capacity },
      });
      const details = [
        "Hello PureCharge, I would like a cooling quotation.",
        `Name: ${values.name}`,
        `Phone: ${values.phone}`,
        `City: ${values.city}`,
        `Area: ${values.area}`,
        `Service: ${values.service}`,
        `Brand: ${values.brand}`,
        `Cooling capacity: ${values.capacity}`,
        `Additional details: ${values.notes || "None"}`,
      ].join("\n");
      setWhatsAppLink(`https://wa.me/${contacts.whatsApp}?text=${encodeURIComponent(details)}`);
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send your request.");
    }
  }

  return (
    <form className="quote-form" onSubmit={prepareRequest}>
      <div className="form-grid">
        <label className="form-field">
          <span>Your full name</span>
          <input name="name" autoComplete="name" placeholder="e.g. Tendai Mukamuri" required />
        </label>
        <label className="form-field">
          <span>Phone or WhatsApp number</span>
          <input name="phone" type="tel" autoComplete="tel" placeholder="0783 081 068" required />
        </label>
        <label className="form-field">
          <span>City / town</span>
          <input name="city" autoComplete="address-level1" defaultValue="Harare" placeholder="e.g. Harare" required />
        </label>
        <label className="form-field">
          <span>Suburb or area</span>
          <input name="area" autoComplete="address-level2" placeholder="e.g. Borrowdale" required />
        </label>
        <label className="form-field">
          <span>Service required</span>
          <select name="service" defaultValue="Supply & install complete package">
            <option>Supply &amp; install complete package</option>
            <option>AC unit purchase only</option>
            <option>Installation only ($90 flat rate)</option>
            <option>Diagnostics, regas &amp; repair</option>
            <option>Preventative service clean</option>
          </select>
        </label>
        <label className="form-field">
          <span>Preferred brand</span>
          <select name="brand" defaultValue="Electro Master inverter">
            <option>Electro Master inverter</option>
            <option>TCL smart inverter</option>
            <option>Hisense inverter expert</option>
            <option>Not sure — please advise</option>
          </select>
        </label>
        <label className="form-field">
          <span>Cooling capacity</span>
          <select
            name="capacity"
            defaultValue={
              defaultCapacity
                ? `${defaultCapacity.btuRating.toLocaleString()} BTU — $ ${defaultCapacity.priceUsd}`
                : "Not sure — please advise"
            }
          >
            <option>Not sure — please advise</option>
            {acUnits.map((unit) => (
              <option key={unit.id}>
                {unit.btuRating.toLocaleString()} BTU — $ {unit.priceUsd}
              </option>
            ))}
            <option>Multiple units or full building</option>
          </select>
        </label>
        <label className="form-field full-width">
          <span>
            Additional details <em>Optional</em>
          </span>
          <textarea
            name="notes"
            rows={4}
            placeholder="Room size, existing wiring, or preferred appointment time"
          />
        </label>
        <LegalConsent purpose="to prepare and respond to this quotation request" />
      </div>
      <div className="form-submit-row">
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send request"} <ArrowUpRight size={16} />
        </Button>
        <p>Your details go to our team so we can respond. You can also send them via WhatsApp.</p>
      </div>
      {status === "sent" && (
        <div className="form-ready" role="status">
          <CheckCircle2 size={19} />
          <span>Your request has been received. Prefer WhatsApp? Send the same details directly.</span>
          <Button asChild variant="outline">
            <a
              href={whatsAppLink}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                trackEvent("whatsapp_quote_dispatched", { metadata: { source: "quote_form" } })
              }
            >
              Open WhatsApp <ArrowUpRight size={15} />
            </a>
          </Button>
        </div>
      )}
      {status === "error" && (
        <p className="form-error" role="alert">
          {error} Please try again, or message us on WhatsApp.
        </p>
      )}
    </form>
  );
}
