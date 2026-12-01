import { useState } from "react";
import { ImageOff } from "lucide-react";

/** Renders the image, or a labelled placeholder when the file is missing. */
export function SiteImage({ src, alt, className, fetchPriority }) {
  const [failed, setFailed] = useState(!src);

  if (failed) {
    return (
      <div className={`site-image-fallback ${className ?? ""}`} role="img" aria-label={alt}>
        <ImageOff size={22} />
        <span>{alt || "Image"}</span>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      fetchPriority={fetchPriority}
      loading={fetchPriority === "high" ? undefined : "lazy"}
      onError={() => setFailed(true)}
    />
  );
}
