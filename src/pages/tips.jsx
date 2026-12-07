import { useMemo, useState } from "react";

import { PostCard } from "@/components/post-card";
import { PageHeading, QuoteCallout, usePageMeta } from "@/components/site-shell";
import { useSiteContent } from "@/lib/content";

export function TipsPage() {
  const { posts } = useSiteContent();
  const [category, setCategory] = useState("All");

  usePageMeta(
    "Tips & Advice | AC Guides for Harare | PureCharge",
    "Practical air conditioning guides for Zimbabwean homes: load shedding protection, BTU sizing, servicing, and repair advice from PureCharge.",
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((post) => post.category)))],
    [posts],
  );

  const visible = useMemo(
    () => (category === "All" ? posts : posts.filter((post) => post.category === category)),
    [posts, category],
  );

  return (
    <>
      <section className="page-intro">
        <div className="content-width">
          <PageHeading path="/tips" />
        </div>
      </section>

      <section className="page-section tips-page">
        <div className="content-width">
          <div className="chip-row tips-filter" role="group" aria-label="Filter tips by topic">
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

          {visible.length === 0 ? (
            <p className="tips-empty">
              New guides are on the way. In the meantime, send us your question on WhatsApp and
              we&apos;ll answer it directly.
            </p>
          ) : (
            <div className="post-grid">
              {visible.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>

      <QuoteCallout />
    </>
  );
}
