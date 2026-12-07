import { hasConsent } from "@/lib/consent";

const SESSION_KEY = "purecharge.analyticsSession";
const REFERRER_KEY = "purecharge.analyticsReferrer";

function makeId() {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch {
    /* ignore */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getAnalyticsSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = makeId();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

export function getDeviceType() {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent ?? "";
  if (/ipad|tablet|playbook|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) {
    return "tablet";
  }
  return /mobi|android|iphone|ipod/i.test(ua) ? "mobile" : "desktop";
}

function firstReferrer() {
  try {
    let referrer = sessionStorage.getItem(REFERRER_KEY);
    if (referrer === null) {
      referrer = document.referrer || "";
      sessionStorage.setItem(REFERRER_KEY, referrer);
    }
    return referrer;
  } catch {
    return "";
  }
}

export function trackEvent(eventType, options = {}) {
  if (!hasConsent("analytics")) return;
  const { city, suburb, path, metadata } = options;
  const payload = {
    eventType,
    city: city || undefined,
    suburb: suburb || undefined,
    path: path ?? (typeof window !== "undefined" ? window.location.pathname : undefined),
    sessionId: getAnalyticsSessionId() || undefined,
    device: getDeviceType(),
    metadata: metadata && typeof metadata === "object" ? metadata : undefined,
  };

  try {
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* tracking must never break the page */
  }

  if (eventType === "page_view") return;
  const props = {
    ...(metadata && typeof metadata === "object" ? metadata : {}),
    city: city || undefined,
    suburb: suburb || undefined,
  };
  try {
    window.plausible?.(eventType, { props });
  } catch {
    /* optional provider */
  }
  try {
    window.umami?.track(eventType, props);
  } catch {
    /* optional provider */
  }
}

export function trackPageView(path) {
  trackEvent("page_view", {
    path,
    metadata: { referrer: firstReferrer() || undefined },
  });
}
