export const POLICY_VERSION = "2026-12-06";
export const CONSENT_KEY = "purecharge_cookie_consent";
export const OPEN_COOKIE_SETTINGS_EVENT = "purecharge:open-cookie-settings";
export const CONSENT_CHANGED_EVENT = "purecharge:consent-changed";

export const CONSENT_CATEGORIES = ["necessary", "functional", "analytics", "marketing"];

export const DEFAULT_PREFERENCES = Object.freeze({
  necessary: true,
  functional: false,
  analytics: false,
  marketing: false,
});

let memoryConsent = null;

function normalize(record) {
  if (!record || typeof record !== "object") return null;
  if (record.version !== 1) return null;
  return {
    necessary: true,
    functional: Boolean(record.functional),
    analytics: Boolean(record.analytics),
    marketing: Boolean(record.marketing),
    policyVersion: record.policyVersion ?? POLICY_VERSION,
    updatedAt: record.updatedAt ?? "",
  };
}

export function getConsent() {
  try {
    const stored = localStorage.getItem(CONSENT_KEY);
    if (stored) return normalize(JSON.parse(stored));
  } catch {
    /* storage or JSON unavailable */
  }
  return memoryConsent;
}

export function hasConsent(category) {
  if (category === "necessary") return true;
  const consent = getConsent();
  return Boolean(consent?.[category]);
}

export function hasConsentChoice() {
  return getConsent() !== null;
}

export function saveConsent(preferences) {
  const record = {
    version: 1,
    necessary: true,
    functional: Boolean(preferences.functional),
    analytics: Boolean(preferences.analytics),
    marketing: Boolean(preferences.marketing),
    policyVersion: POLICY_VERSION,
    updatedAt: new Date().toISOString(),
  };
  memoryConsent = record;
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
  } catch {
    /* storage unavailable; keep the in-memory choice */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: record }));
  }
  return record;
}

export function acceptAllConsent() {
  return saveConsent({ functional: true, analytics: true, marketing: true });
}

export function refuseOptionalConsent() {
  return saveConsent(DEFAULT_PREFERENCES);
}

export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
  }
}

export function subscribeConsent(handler) {
  if (typeof window === "undefined") return () => {};
  const listener = (event) => handler(event.detail);
  window.addEventListener(CONSENT_CHANGED_EVENT, listener);
  return () => window.removeEventListener(CONSENT_CHANGED_EVENT, listener);
}
