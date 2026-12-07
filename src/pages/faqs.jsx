import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { FaqAccordion } from "@/components/faq-accordion";
import { PageHeading, QuoteCallout, useJsonLd, usePageMeta } from "@/components/site-shell";
import { useSiteContent } from "@/lib/content";

export function FaqsPage() {
  const { faqs } = useSiteContent();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  usePageMeta(
    "FAQs | Air Conditioning Questions in Harare | PureCharge",
    "Straight answers on AC sizing, installation costs, load shedding, servicing, and repairs in Harare from the PureCharge team.",
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(faqs.map((faq) => faq.category)))],
    [faqs],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return faqs.filter((faq) => {
      const inCategory = category === "All" || faq.category === category;
      const inSearch =
        !needle ||
        faq.question.toLowerCase().includes(needle) ||
        faq.answer.toLowerCase().includes(needle);
      return inCategory && inSearch;
    });
  }, [faqs, category, query]);

  const jsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    }),
    [faqs],
  );
  useJsonLd("faq-jsonld", jsonLd);

  return (
    <>
      <section className="page-intro">
        <div className="content-width">
          <PageHeading path="/faqs" />
        </div>
      </section>

      <section className="page-section faq-page">
        <div className="content-width">
          <div className="faq-toolbar">
            <label className="faq-search">
              <Search size={16} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search questions, e.g. load shedding, price, BTU"
                aria-label="Search frequently asked questions"
              />
            </label>
            <div className="chip-row" role="group" aria-label="Filter by topic">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={item === category ? "chip active" : "chip"}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <FaqAccordion items={visible} />
          <p className="faq-note">
            Still unsure? Send us your room size and suburb on WhatsApp and we&apos;ll point you in
            the right direction.
          </p>
        </div>
      </section>

      <QuoteCallout />
    </>
  );
}
