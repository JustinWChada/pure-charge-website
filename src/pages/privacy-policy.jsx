import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

import { usePageMeta } from "@/components/site-shell";
import { useContacts, useSettings } from "@/lib/content";
import { openCookieSettings, POLICY_VERSION } from "@/lib/consent";

export function PrivacyPolicyPage() {
  const settings = useSettings();
  const contacts = useContacts();
  const dpoEmail = settings.dpo_email || "dpo@purecharge.co.zw";
  const licenceNumber = settings.potraz_licence_number?.trim();

  usePageMeta(
    "Privacy Policy | PureCharge Climate Systems",
    "How PureCharge Climate Systems collects, uses and protects personal data under Zimbabwe's Cyber and Data Protection Act [Chapter 12:07].",
    { type: "article" },
  );

  return (
    <div className="legal-page">
      <div className="legal-page-intro">
        <div className="content-width">
          <span className="legal-kicker">
            <ShieldCheck size={14} /> Data protection
          </span>
          <h1>Privacy Policy</h1>
          <p>
            How PureCharge Climate Systems handles personal information when you use our website,
            size a room, request a quotation, use AR View or become a customer.
          </p>
          <div className="legal-meta">
            <span>Effective {POLICY_VERSION}</span>
            <span>Last updated {POLICY_VERSION}</span>
            <span>Cyber and Data Protection Act [Chapter 12:07]</span>
          </div>
        </div>
      </div>

      <div className="content-width legal-layout">
        <article className="legal-content">
          <section>
            <h2>1. Who is responsible for your data</h2>
            <p>
              PureCharge Climate Systems (“PureCharge”, “we”, “us”) is the Data Controller for the
              personal information described in this policy. We operate under Zimbabwe’s{" "}
              <strong>Cyber and Data Protection Act [Chapter 12:07]</strong> and the{" "}
              <strong>Cyber and Data Protection Regulations, 2024 (SI 155 of 2024)</strong>.
            </p>
            {licenceNumber ? (
              <p>
                POTRAZ data controller licence: <strong>{licenceNumber}</strong>. Our Data
                Protection Officer is the first point of contact for privacy questions.
              </p>
            ) : (
              <p>
                Our POTRAZ data controller registration details are maintained by PureCharge and
                are available from our Data Protection Officer on request. We do not publish a
                licence number until it has been issued and verified.
              </p>
            )}
            <div className="legal-note">
              <p>
                This policy applies to this website and to quotations and service enquiries made
                through it. It does not replace any separate agreement you sign for installation
                work.
              </p>
            </div>
          </section>

          <section>
            <h2>2. Information we collect</h2>
            <p>
              We collect only what is needed to answer your enquiry, estimate cooling, arrange
              service or run the website safely.
            </p>
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Examples</th>
                  <th>When collected</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Contact details</td>
                  <td>Full name and phone or WhatsApp number</td>
                  <td>When you submit a quote, sizing or review form</td>
                </tr>
                <tr>
                  <td>Location</td>
                  <td>City or town, suburb or area</td>
                  <td>When you request a quote or service</td>
                </tr>
                <tr>
                  <td>Property and cooling details</td>
                  <td>Room length and width, sun exposure, occupants, appliances, calculated BTU</td>
                  <td>When you use the Instant BTU Calculator</td>
                </tr>
                <tr>
                  <td>Enquiry details</td>
                  <td>Service type, preferred brand, capacity and notes you choose to add</td>
                  <td>When you request a quotation</td>
                </tr>
                <tr>
                  <td>Review content</td>
                  <td>Name, area, service, rating and the review text</td>
                  <td>When you submit customer feedback</td>
                </tr>
                <tr>
                  <td>Technical and usage data</td>
                  <td>Browser and device type, pages and actions, approximate area you submitted, standard security logs</td>
                  <td>When you browse the site; analytics only after you allow it</td>
                </tr>
                <tr>
                  <td>Team account data</td>
                  <td>Staff name, email address and securely hashed password</td>
                  <td>When an invited team member activates an account</td>
                </tr>
              </tbody>
            </table>
            <p>
              Our public quote, sizing and review forms do not ask for your email address. We do not
              ask for payment card details on this website.
            </p>
          </section>

          <section>
            <h2>3. Why we use it and our lawful basis</h2>
            <ul>
              <li>
                <strong>To prepare a quotation and provide services.</strong> We use contact,
                location, room and enquiry details to size a system, respond to you and arrange
                installation or repair. This is processing needed before entering a contract and to
                perform it.
              </li>
              <li>
                <strong>With your consent.</strong> We use optional functional storage and
                analytics only after you allow them. We rely on your consent to publish an approved
                customer review. You may withdraw consent at any time.
              </li>
              <li>
                <strong>Legitimate interests.</strong> We protect the website, prevent misuse,
                maintain audit logs and improve our services. We balance these interests against
                your rights.
              </li>
              <li>
                <strong>Legal obligations.</strong> We keep records needed for tax, accounting,
                consumer protection, regulatory and security purposes.
              </li>
              <li>
                <strong>Marketing.</strong> We do not add you to marketing lists without a separate
                choice. You can object to direct marketing at any time, free of charge.
              </li>
            </ul>
          </section>

          <section>
            <h2>4. Cookies, local storage and analytics</h2>
            <p>
              The site needs a small amount of browser storage to remember your privacy choice and
              keep security and forms working. Optional categories stay off until you allow them:
            </p>
            <ul>
              <li>
                <strong>Necessary:</strong> security, form delivery and your consent record. Always
                active.
              </li>
              <li>
                <strong>Functional:</strong> small conveniences such as remembering that the AR
                prompt has already appeared.
              </li>
              <li>
                <strong>Analytics:</strong> first-party counts of pages, sizing checks and quote
                demand. We use this to understand demand across Zimbabwe, not to build advertising
                profiles.
              </li>
              <li>
                <strong>Marketing:</strong> reserved for future campaign measurement and currently
                unused.
              </li>
            </ul>
            <p>
              You can change your choice at any time using the cookie settings control. Your choice
              is stored in your browser under a PureCharge key until you clear site data or choose
              again.
            </p>
            <button type="button" className="legal-aside-button" onClick={openCookieSettings}>
              Open cookie and storage settings
            </button>
          </section>

          <section>
            <h2>5. Who we share it with</h2>
            <p>
              <strong>We do not sell, trade or rent personal data.</strong> We share it only as
              needed to run the service:
            </p>
            <ul>
              <li>
                Cloud database and hosting providers that process data on our instructions, under
                security and confidentiality obligations.
              </li>
              <li>
                WhatsApp (operated by Meta) when you choose to send a quote request or message us
                there. That communication is also governed by WhatsApp’s own terms.
              </li>
              <li>
                Professional advisers and service providers who help with accounting, security or
                technical support, where necessary and under appropriate obligations.
              </li>
              <li>
                Regulators, courts or law enforcement where Zimbabwean law requires disclosure, or
                to establish or defend legal claims.
              </li>
            </ul>
          </section>

          <section>
            <h2>6. Cross-border processing</h2>
            <p>
              Our database and hosting infrastructure may be located outside Zimbabwe. Where
              personal data is transferred across borders, we use appropriate technical and
              contractual safeguards and will notify POTRAZ as required under Section 28 of the
              Cyber and Data Protection Act.
            </p>
            <p>
              If you choose to continue a conversation on WhatsApp, that platform processes your
              information in other jurisdictions under its own policies.
            </p>
          </section>

          <section>
            <h2>7. Security and breach notification</h2>
            <p>
              We use HTTPS/TLS for web traffic, hashed staff passwords, role-based access control,
              restricted developer access and recorded administrative actions. Access to customer
              information is limited to people who need it for their work.
            </p>
            <p>
              No system is completely secure. If a personal data breach occurs, we will contain and
              assess it and notify POTRAZ within 24 hours of becoming aware where the law requires.
              If the breach is likely to pose a high risk to your rights and freedoms, we will
              notify affected people within 72 hours, describing what happened and what to do.
            </p>
          </section>

          <section>
            <h2>8. How long we keep it</h2>
            <ul>
              <li>
                <strong>Unconverted quote enquiries:</strong> contact and location details are
                archived after 12 months. We anonymise the personal fields and keep the remaining
                sizing data only for aggregate demand analysis.
              </li>
              <li>
                <strong>Completed jobs:</strong> kept for as long as needed to provide aftercare and
                meet tax, accounting and legal record-keeping duties.
              </li>
              <li>
                <strong>Reviews:</strong> kept while published or while needed to handle a query,
                then removed or anonymised when no longer necessary.
              </li>
              <li>
                <strong>Analytics:</strong> kept in first-party systems only for as long as needed
                to understand website demand and performance, then reviewed or deleted.
              </li>
              <li>
                <strong>Cookie choice:</strong> stored in your browser until you change it or clear
                site data.
              </li>
            </ul>
          </section>

          <section>
            <h2>9. Your rights</h2>
            <p>Subject to Zimbabwean law and any applicable exemptions, you may:</p>
            <ul>
              <li>Ask whether we hold your personal data and request a copy.</li>
              <li>Ask us to correct inaccurate or incomplete information.</li>
              <li>Ask us to delete data where consent is withdrawn or processing is no longer needed.</li>
              <li>Object to direct marketing at any time, without charge.</li>
              <li>Withdraw consent for optional storage or analytics.</li>
              <li>Ask us to restrict certain processing while a concern is investigated.</li>
            </ul>
            <p>
              We may need to verify your identity before acting on a request. We will respond within
              the time required by law and will explain if an exemption applies.
            </p>
          </section>

          <section>
            <h2>10. Children</h2>
            <p>
              This website and our services are intended for adults arranging household or business
              services. We do not knowingly collect personal information from children. If you
              believe a child has submitted information, contact us so we can remove it.
            </p>
          </section>

          <section>
            <h2>11. Complaints and regulator</h2>
            <p>
              Please contact our Data Protection Officer first so we can try to resolve the issue.
              You also have the right to complain to the Postal and Telecommunications Regulatory
              Authority of Zimbabwe (POTRAZ).
            </p>
            <p>
              <strong>POTRAZ</strong>
              <br />
              Data Protection Authority
              <br />
              100 Jabavu Drive, Highlands, Harare, Zimbabwe
              <br />
              <a href="https://www.potraz.gov.zw" target="_blank" rel="noreferrer">
                www.potraz.gov.zw
              </a>
            </p>
          </section>

          <section>
            <h2>12. Changes to this policy</h2>
            <p>
              We may update this policy when our services, systems or legal duties change. The
              revised version will show a new effective date. If a change materially affects how we
              use your data, we will take reasonable steps to bring it to your attention.
            </p>
          </section>
        </article>

        <aside className="legal-aside">
          <h2>Data Protection Officer</h2>
          <p>Contact the DPO to exercise a privacy right or ask a question about this policy.</p>
          <a href={`mailto:${dpoEmail}`}>{dpoEmail}</a>
          {contacts.primaryPhone && (
            <a href={`tel:${contacts.primaryPhone.replaceAll(" ", "")}`}>{contacts.primaryPhone}</a>
          )}
          <p>PureCharge Climate Systems, Harare, Zimbabwe</p>
          <div className="legal-aside-links">
            <button type="button" className="legal-aside-button" onClick={openCookieSettings}>
              Cookie Settings
            </button>
            <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
            <Link to="/contact">Contact our team</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
