import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie, ShieldCheck, X } from "lucide-react";

import {
  acceptAllConsent,
  DEFAULT_PREFERENCES,
  getConsent,
  hasConsentChoice,
  OPEN_COOKIE_SETTINGS_EVENT,
  refuseOptionalConsent,
  saveConsent,
} from "@/lib/consent";

function currentPreferences() {
  const consent = getConsent();
  return {
    functional: Boolean(consent?.functional),
    analytics: Boolean(consent?.analytics),
    marketing: Boolean(consent?.marketing),
  };
}

export function CookieConsentBanner() {
  const [open, setOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);

  useEffect(() => {
    if (!hasConsentChoice()) setOpen(true);
    const openSettings = () => {
      setPreferences(currentPreferences());
      setOpen(true);
      setPreferencesOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
  }, []);

  function close() {
    setOpen(false);
    setPreferencesOpen(false);
  }

  function chooseAll() {
    acceptAllConsent();
    close();
  }

  function chooseNecessary() {
    refuseOptionalConsent();
    close();
  }

  function toggle(category) {
    setPreferences((current) => ({ ...current, [category]: !current[category] }));
  }

  function savePreferences() {
    saveConsent(preferences);
    close();
  }

  if (!open) return null;

  return (
    <>
      <section
        className="cookie-banner"
        role="dialog"
        aria-modal="false"
        aria-label="Cookie and privacy choices"
      >
        <div className="cookie-banner-mark">
          <Cookie size={20} />
        </div>
        <div className="cookie-banner-copy">
          <strong>Your privacy choices</strong>
          <p>
            We use necessary storage to run the site. Optional analytics and functional storage
            are used only if you allow them. Read our{" "}
            <Link to="/privacy-policy">Privacy Policy</Link> and{" "}
            <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>.
          </p>
        </div>
        <div className="cookie-banner-actions">
          <button type="button" className="cookie-button cookie-button-primary" onClick={chooseAll}>
            Accept all
          </button>
          <button type="button" className="cookie-button" onClick={chooseNecessary}>
            Refuse optional
          </button>
          <button
            type="button"
            className="cookie-button cookie-button-text"
            onClick={() => {
              setPreferences(currentPreferences());
              setPreferencesOpen(true);
            }}
          >
            Customise
          </button>
        </div>
        <button
          type="button"
          className="cookie-close"
          aria-label="Refuse optional storage and close"
          onClick={chooseNecessary}
        >
          <X size={16} />
        </button>
      </section>

      {preferencesOpen && (
        <div className="cookie-overlay" role="presentation">
          <div
            className="cookie-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-preferences-title"
          >
            <div className="cookie-modal-head">
              <div>
                <span className="cookie-modal-icon">
                  <ShieldCheck size={18} />
                </span>
                <h2 id="cookie-preferences-title">Cookie and storage preferences</h2>
              </div>
              <button type="button" className="cookie-close" aria-label="Close preferences" onClick={close}>
                <X size={17} />
              </button>
            </div>
            <p className="cookie-modal-intro">
              Necessary storage keeps forms, security and your privacy choice working. Everything
              else stays off until you choose it, and you can change this later from the footer.
            </p>

            <div className="cookie-category">
              <div>
                <strong>Necessary</strong>
                <p>Security, form delivery, and remembering your privacy choice. Always active.</p>
              </div>
              <input type="checkbox" checked disabled aria-label="Necessary storage is always active" />
            </div>

            <label className="cookie-category">
              <div>
                <strong>Functional</strong>
                <p>Remembers small conveniences such as whether the AR prompt has already appeared.</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.functional}
                onChange={() => toggle("functional")}
              />
            </label>

            <label className="cookie-category">
              <div>
                <strong>Analytics</strong>
                <p>
                  Privacy-focused, first-party counts of pages, sizing checks and quote demand. No
                  advertising profiles are built from this data.
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.analytics}
                onChange={() => toggle("analytics")}
              />
            </label>

            <label className="cookie-category">
              <div>
                <strong>Marketing</strong>
                <p>Reserved for future campaign measurement. PureCharge does not currently use it.</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.marketing}
                onChange={() => toggle("marketing")}
              />
            </label>

            <div className="cookie-modal-actions">
              <button type="button" className="cookie-button cookie-button-text" onClick={chooseNecessary}>
                Refuse optional
              </button>
              <button type="button" className="cookie-button cookie-button-primary" onClick={savePreferences}>
                Save preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
