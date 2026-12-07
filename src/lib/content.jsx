import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    try {
      setError(null);
      const data = await api("/content");
      setContent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load site content.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo(
    () => ({ content, loading, error, reload }),
    [content, loading, error, reload],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContentState() {
  const context = useContext(ContentContext);
  if (!context) throw new Error("useContentState must be used inside ContentProvider");
  return context;
}

export function useSiteContent() {
  const { content } = useContentState();
  if (!content) throw new Error("Site content is not loaded yet");
  return content;
}

export function useSettings() {
  return useSiteContent().settings;
}

export function useContacts() {
  const settings = useSettings();
  return {
    primaryPhone: settings.phone_primary ?? "",
    secondaryPhone: settings.phone_secondary ?? "",
    whatsApp: settings.whatsapp_number ?? "",
    serviceArea: settings.service_area ?? "",
    serviceAreaShort: settings.service_area_short ?? "",
    hoursNote: settings.hours_note ?? "",
    installationPrice: Number(settings.installation_price ?? "0"),
    popularCapacity: settings.popular_capacity ?? "",
  };
}
