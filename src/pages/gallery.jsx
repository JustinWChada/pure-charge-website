import { ArrowUpRight } from "lucide-react";

import { PageHeading, QuoteCallout, usePageMeta } from "@/components/site-shell";
import { SiteImage } from "@/components/site-image";
import { useSettings, useSiteContent } from "@/lib/content";

export function GalleryPage() {
  const { portfolio } = useSiteContent();
  const settings = useSettings();
  usePageMeta(
    "AC Installations in Harare | PureCharge Gallery",
    "Recent split AC installations, repairs, and maintenance visits across Borrowdale, Avondale, Mount Pleasant, and Greater Harare.",
  );

  return (
    <>
      <section className="page-intro">
        <div className="content-width">
          <PageHeading path="/gallery" />
        </div>
      </section>
      <section className="page-section gallery-section">
        <div className="content-width">
          <div className="gallery-grid">
            {portfolio.map((project, index) => (
              <figure className={`gallery-card gallery-card-${index + 1}`} key={project.id}>
                <div className="gallery-photo">
                  <SiteImage src={project.mediaUrl} alt={project.alt} />
                  <span className="gallery-number">0{index + 1}</span>
                </div>
                <figcaption>
                  <div>
                    <h2>{project.title}</h2>
                    <p>{[project.suburb, project.description].filter(Boolean).join(" · ")}</p>
                  </div>
                  <ArrowUpRight size={18} />
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="gallery-caption">{settings.gallery_caption}</p>
        </div>
      </section>
      <QuoteCallout />
    </>
  );
}
