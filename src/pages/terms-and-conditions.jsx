import { Link } from "react-router-dom";
import { FileText } from "lucide-react";

import { usePageMeta } from "@/components/site-shell";
import { useContacts, useSettings } from "@/lib/content";
import { openCookieSettings, POLICY_VERSION } from "@/lib/consent";

export function TermsConditionsPage() {
  const settings = useSettings();
  const contacts = useContacts();
  const dpoEmail = settings.dpo_email || "dpo@purecharge.co.zw";

  usePageMeta(
    "Terms and Conditions | PureCharge Climate Systems",
    "The terms that apply to the PureCharge website, Instant BTU Calculator, AR View, quotations and air conditioning services in Zimbabwe.",
    { type: "article" },
  );

  return (
    <div className="legal-page">
      <div className="legal-page-intro">
        <div className="content-width">
          <span className="legal-kicker">
            <FileText size={14} /> Service terms
          </span>
          <h1>Terms and Conditions</h1>
          <p>
            These terms apply to the PureCharge website, sizing tools, quotations and air
            conditioning services in Zimbabwe. Please read them before you submit a request.
          </p>
          <div className="legal-meta">
            <span>Effective {POLICY_VERSION}</span>
            <span>Last updated {POLICY_VERSION}</span>
            <span>Jurisdiction: Republic of Zimbabwe</span>
          </div>
        </div>
      </div>

      <div className="content-width legal-layout">
        <article className="legal-content">
          <section>
            <h2>1. Agreement to these terms</h2>
            <p>
              By using the PureCharge Climate Systems website, Instant BTU Calculator, AR View or
              by submitting a quotation or service request, you agree to these Terms and Conditions
              and our <Link to="/privacy-policy">Privacy Policy</Link>. If you do not agree, please
              do not use the forms or tools.
            </p>
            <p>
              You must be at least 18 years old and able to enter a binding agreement. If you submit
              details for a business or another person, you confirm that you are authorised to do
              so.
            </p>
          </section>

          <section>
            <h2>2. Services and standard pricing</h2>
            <p>
              PureCharge supplies, installs, maintains and repairs residential and commercial air
              conditioning in Harare and other urban centres in Zimbabwe, subject to availability.
            </p>
            <ul>
              <li>
                <strong>Standard fitment:</strong> the advertised <strong>US$90</strong> fee covers
                a standard back-to-back wall split installation with up to 3 metres of copper
                piping, using standard brackets and normal access.
              </li>
              <li>
                <strong>Equipment:</strong> air conditioner prices start from <strong>US$460</strong>{" "}
                for a 9,000 BTU inverter unit, subject to stock, model availability and confirmation
                at the time of order.
              </li>
              <li>
                <strong>Additional work:</strong> longer pipe runs, core drilling, trunking,
                electrical work, high-wall or roof access, specialised brackets, crane access or
                other non-standard work will be quoted before work starts.
              </li>
            </ul>
            <p>
              Prices are shown in United States dollars unless stated otherwise. Any taxes, levies
              or delivery charges that apply will be shown on the quotation or invoice.
            </p>
          </section>

          <section>
            <h2>3. Quotations, estimates and site checks</h2>
            <ul>
              <li>
                The Instant BTU Calculator provides a preliminary estimate only. It uses standard
                Zimbabwean sizing assumptions and cannot inspect your wiring, wall structure, pipe
                route, roof, drainage or actual heat load.
              </li>
              <li>
                A final price and installation method are subject to a site assessment by an
                authorised PureCharge technician.
              </li>
              <li>
                Written quotations sent by WhatsApp or invoice are valid for <strong>14 calendar
                days</strong> from the date of issue, unless stated otherwise, because equipment
                prices, stock and exchange rates can change.
              </li>
              <li>
                A quotation is not a confirmed booking until PureCharge accepts it and any required
                deposit or confirmation is received.
              </li>
            </ul>
          </section>

          <section>
            <h2>4. Instant BTU Calculator disclaimer</h2>
            <p>
              The calculator recommends a cooling capacity and unit based on the room information
              you enter. The result is an estimate for guidance, not a guarantee that a particular
              unit will achieve a specific room temperature. Final equipment sizing must be verified
              on site. PureCharge is not responsible for a purchase decision made solely on the
              calculator output without a site check.
            </p>
          </section>

          <section>
            <h2>5. AR View disclaimer</h2>
            <p>
              The “See It On Your Wall” AR View uses 3D web models to help you visualise placement.
              AR scale and appearance can vary with your phone camera, lighting, surface detection
              and browser. The physical product dimensions, colour and clearances in the
              manufacturer’s specifications take precedence over the AR visualisation.
            </p>
          </section>

          <section>
            <h2>6. WhatsApp and operational communications</h2>
            <p>
              When you submit a form, you consent to PureCharge contacting you about that enquiry by
              phone, WhatsApp or another contact method you provide. These are operational
              messages, not marketing. WhatsApp messages are also subject to WhatsApp’s own terms.
            </p>
            <p>
              Keep your phone number accurate and available. If we cannot reach you, we may close
              the enquiry after reasonable attempts.
            </p>
          </section>

          <section>
            <h2>7. Site access, installation and payment</h2>
            <ul>
              <li>
                You must provide safe, lawful access to the installation area and tell us about
                known hazards, restricted access, landlord rules or body-corporate requirements.
              </li>
              <li>
                You are responsible for ensuring a suitable electrical supply is available unless
                electrical work is included in the accepted quotation.
              </li>
              <li>
                Payment terms, deposits and accepted payment methods are stated on the quotation or
                invoice. Work may be scheduled only after any required deposit is confirmed.
              </li>
              <li>
                We may pause or reschedule work where access, safety, weather, stock or site
                conditions make it unsafe or impractical. We will communicate a revised plan.
              </li>
            </ul>
          </section>

          <section>
            <h2>8. Equipment warranties and workmanship</h2>
            <p>
              Manufacturer warranties apply to equipment according to the manufacturer’s terms.
              PureCharge’s workmanship guarantee, if any, is stated on your quotation or invoice.
              Warranties do not cover damage caused by incorrect use, unauthorised repairs, power
              surges, load-shedding-related electrical damage, water ingress, pests, physical damage
              or failure to follow maintenance instructions.
            </p>
            <p>
              Please report a suspected installation fault promptly so we can inspect it. Do not
              allow another technician to alter our work before we have had a reasonable chance to
              assess it.
            </p>
          </section>

          <section>
            <h2>9. Cancellations and changes</h2>
            <p>
              You may request a change or cancellation before work begins. We will tell you whether
              any stock, delivery, travel or restocking cost applies. Once equipment has been
              ordered or installation has started, cancellation may not be possible or may carry a
              reasonable charge. Nothing in these terms limits rights you have under Zimbabwean
              consumer law.
            </p>
          </section>

          <section>
            <h2>10. Your responsibilities and acceptable use</h2>
            <ul>
              <li>Provide accurate contact, location and room information.</li>
              <li>Do not submit another person’s information without their permission.</li>
              <li>
                Do not attempt to reverse-engineer, scrape, overload, bypass security, inject
                malicious code or gain unauthorised access to the website, API or admin dashboard.
              </li>
              <li>Do not use the site for unlawful, fraudulent or abusive activity.</li>
            </ul>
          </section>

          <section>
            <h2>11. Intellectual property</h2>
            <p>
              The website design, text, graphics, photographs, logo, BTU sizing logic, AR models and
              custom code are owned by or licensed to PureCharge and are protected by Zimbabwean
              intellectual property law. You may view and share links for personal, non-commercial
              use. You may not copy, republish or commercially exploit the material without written
              permission.
            </p>
            <p>
              Third-party brand names and trademarks belong to their respective owners and are used
              only to identify products or compatible equipment.
            </p>
          </section>

          <section>
            <h2>12. Limitation of liability</h2>
            <p>
              To the extent permitted by law, PureCharge is not liable for indirect, incidental or
              consequential loss arising from use of the website, reliance on a calculator or AR
              estimate, or a temporary service interruption. We do not exclude liability that
              cannot lawfully be excluded, including liability for fraud, death or personal injury
              caused by negligence.
            </p>
            <p>
              Our responsibility for equipment and installation work is governed by the accepted
              quotation, invoice, manufacturer warranty and applicable Zimbabwean consumer law.
            </p>
          </section>

          <section>
            <h2>13. Privacy and your data</h2>
            <p>
              Our <Link to="/privacy-policy">Privacy Policy</Link> explains what we collect, why we
              collect it, how long we keep it and how to exercise your rights. Optional analytics
              and functional storage are used only after you allow them. You can change your choice
              at any time.
            </p>
            <button type="button" className="legal-aside-button" onClick={openCookieSettings}>
              Open cookie and storage settings
            </button>
          </section>

          <section>
            <h2>14. Governing law and disputes</h2>
            <p>
              These terms are governed by the laws of the <strong>Republic of Zimbabwe</strong>.
              Before starting formal proceedings, please contact us so we can try to resolve the
              issue. If a dispute cannot be resolved, it will be dealt with by the courts of
              Zimbabwe, unless the law requires another forum.
            </p>
          </section>

          <section>
            <h2>15. Changes and contact</h2>
            <p>
              We may update these terms as our services or the law change. The revised version will
              show a new effective date. Continued use of the website after an update means you
              accept the revised terms.
            </p>
            <p>
              Questions about these terms or a quotation can be sent to{" "}
              <a href={`mailto:${dpoEmail}`}>{dpoEmail}</a>
              {contacts.primaryPhone ? (
                <>
                  {" "}or{" "}
                  <a href={`tel:${contacts.primaryPhone.replaceAll(" ", "")}`}>
                    {contacts.primaryPhone}
                  </a>
                </>
              ) : null}
              .
            </p>
          </section>
        </article>

        <aside className="legal-aside">
          <h2>Need help?</h2>
          <p>Ask about a quotation, installation or these terms.</p>
          {contacts.primaryPhone && (
            <a href={`tel:${contacts.primaryPhone.replaceAll(" ", "")}`}>{contacts.primaryPhone}</a>
          )}
          <a href={`mailto:${dpoEmail}`}>{dpoEmail}</a>
          <p>PureCharge Climate Systems, Harare, Zimbabwe</p>
          <div className="legal-aside-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/contact">Request a quote</Link>
            <button type="button" className="legal-aside-button" onClick={openCookieSettings}>
              Cookie Settings
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
