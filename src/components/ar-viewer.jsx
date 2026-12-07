import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ScanLine, X } from "lucide-react";

import { Button } from "@/components/button";
import { useSiteContent } from "@/lib/content";
import { trackEvent } from "@/lib/analytics";
import { hasConsent, hasConsentChoice } from "@/lib/consent";

const ArContext = createContext(null);
const PROMPT_KEY = "purecharge_ar_prompt_shown";

export function useAr() {
  const context = useContext(ArContext);
  if (!context) throw new Error("useAr must be used inside ArProvider");
  return context;
}

export function ArProvider({ children }) {
  const { acUnits } = useSiteContent();
  const { pathname } = useLocation();
  const onLegalPage =
    pathname.startsWith("/privacy-policy") || pathname.startsWith("/terms-and-conditions");
  const [requestedUnit, setRequestedUnit] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [arError, setArError] = useState("");
  const viewerRef = useRef(null);
  const secureContext = typeof window !== "undefined" && window.isSecureContext;

  const defaultUnit = useMemo(() => {
    const withModel = acUnits.filter((unit) => unit.arModelUrl);
    return withModel.find((unit) => unit.popular) ?? withModel[0] ?? acUnits[0] ?? null;
  }, [acUnits]);

  const openAr = useCallback(
    (unit) => {
      const target = unit ?? defaultUnit;
      if (!target) return;
      trackEvent("ar_model_launched", {
        metadata: {
          source: promptOpen ? "prompt" : "cta",
          modelName: target.modelName,
          btuRating: target.btuRating,
        },
      });
      setRequestedUnit(target);
      setArError("");
      setViewerOpen(true);
      setPromptOpen(false);
      if (hasConsent("functional")) {
        try {
          localStorage.setItem(PROMPT_KEY, "1");
        } catch {
          /* storage unavailable */
        }
      }
    },
    [defaultUnit, promptOpen],
  );

  const closeAr = useCallback(() => setViewerOpen(false), []);

  useEffect(() => {
    if (!promptOpen) return;
    trackEvent("ar_modal_viewed", {
      metadata: { modelName: defaultUnit?.modelName ?? "" },
    });
  }, [promptOpen, defaultUnit]);

  useEffect(() => {
    if (!viewerOpen) return undefined;
    let cancelled = false;
    import("@google/model-viewer").catch(() => {
      if (!cancelled) setViewerOpen(false);
    });
    return () => {
      cancelled = true;
    };
  }, [viewerOpen]);

  useEffect(() => {
    if (!viewerOpen) return undefined;
    const element = viewerRef.current;
    if (!element) return undefined;
    const onStatus = (event) => {
      if (event.detail?.status !== "failed") return;
      setArError(
        "AR could not start on this device. Open the live site over HTTPS in Safari (iPhone) or Chrome (Android) and try again.",
      );
    };
    element.addEventListener("ar-status", onStatus);
    return () => element.removeEventListener("ar-status", onStatus);
  }, [viewerOpen]);

  useEffect(() => {
    let seen = true;
    if (onLegalPage || !hasConsentChoice()) return undefined;
    if (hasConsent("functional")) {
      try {
        seen = localStorage.getItem(PROMPT_KEY) === "1";
      } catch {
        /* storage unavailable */
      }
    } else {
      seen = false;
    }
    if (seen || !defaultUnit) return undefined;
    const timer = setTimeout(() => setPromptOpen(true), 1800);
    return () => clearTimeout(timer);
  }, [defaultUnit, onLegalPage]);

  const dismissPrompt = useCallback(() => {
    setPromptOpen(false);
    if (!hasConsent("functional")) return;
    try {
      localStorage.setItem(PROMPT_KEY, "1");
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    if (!viewerOpen && !promptOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (viewerOpen) closeAr();
      else dismissPrompt();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewerOpen, promptOpen, closeAr, dismissPrompt]);

  const activeUnit = requestedUnit ?? defaultUnit;
  const contextValue = useMemo(() => ({ openAr }), [openAr]);

  return (
    <ArContext.Provider value={contextValue}>
      {children}

      {promptOpen && !viewerOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl">
            <p className="eyebrow">New · AR wall preview</p>
            <h2 className="mt-2 font-heading text-2xl font-bold">See it on your wall first.</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Place a true-to-scale PureCharge unit in your room before you buy. Works on most
              recent phones.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button type="button" onClick={() => openAr(defaultUnit)}>
                <ScanLine size={16} /> Try AR wall view
              </Button>
              <Button type="button" variant="ghost" onClick={dismissPrompt}>
                Maybe later
              </Button>
            </div>
          </div>
        </div>
      )}

      {viewerOpen && activeUnit && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="AR wall preview"
        >
          <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl">
            <button
              type="button"
              onClick={closeAr}
              aria-label="Close AR preview"
              className="absolute right-3 top-3 z-10 rounded-full bg-card/90 p-2 shadow"
            >
              <X size={18} />
            </button>
            {activeUnit.arModelUrl ? (
              <model-viewer
                ref={viewerRef}
                src={activeUnit.arModelUrl}
                alt={`${activeUnit.modelName} 3D model`}
                ar=""
                ar-modes="scene-viewer webxr quick-look"
                ar-placement="wall"
                ar-scale="fixed"
                camera-controls=""
                auto-rotate=""
                touch-action="pan-y"
                shadow-intensity="1"
                exposure="1"
                style={{ width: "100%", height: "58vh", backgroundColor: "#eef3f9" }}
              >
                {secureContext && (
                  <button
                    slot="ar-button"
                    type="button"
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg"
                  >
                    View in your room
                  </button>
                )}
              </model-viewer>
            ) : (
              <div className="flex h-64 items-center justify-center p-8 text-sm text-muted-foreground">
                The 3D model for this unit is coming soon.
              </div>
            )}
            <div className="border-t border-border p-4">
              <p className="text-sm font-semibold">{activeUnit.modelName}</p>
              <p className="text-sm text-muted-foreground">
                {Number(activeUnit.btuRating).toLocaleString()} BTU · ${activeUnit.priceUsd} + $
                {activeUnit.installationFee} installation
              </p>
              {arError ? (
                <p className="mt-2 text-xs font-semibold text-destructive">{arError}</p>
              ) : secureContext ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  On a phone, tap “View in your room”, allow camera access and point at the wall.
                  On desktop, drag to rotate the unit in 3D.
                </p>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">
                  In-room AR needs a secure HTTPS connection. Open the live site on your phone to
                  place the unit on your wall; here you can still drag to inspect it in 3D.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </ArContext.Provider>
  );
}
