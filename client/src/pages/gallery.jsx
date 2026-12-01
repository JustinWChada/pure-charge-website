import { ArrowUpRight } from "lucide-react";

import { PageHeading, QuoteCallout, usePageMeta } from "@/components/site-shell";
import { SiteImage } from "@/components/site-image";
import { useSettings, useSiteContent } from "@/lib/content";

export function GalleryPage() {
  const { gallery } = useSiteContent();
  const settings = useSettings();
  usePageMeta(
    "Gallery | PureCharge Climate Systems",
    "Recent air conditioning installations and service work across Harare.",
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
            {gallery.map((project, index) => (
              <figure className={`gallery-card gallery-card-${index + 1}`} key={project.id}>
                <div className="gallery-photo">
                  <SiteImage src={project.image_url} alt={project.alt} />
                  <span className="gallery-number">0{index + 1}</span>
                </div>
                <figcaption>
                  <div>
                    <h2>{project.location}</h2>
                    <p>{project.unit}</p>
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
