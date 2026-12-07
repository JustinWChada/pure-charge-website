import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, User } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PostCard } from "@/components/post-card";
import { ShareBar } from "@/components/share-bar";
import { SiteImage } from "@/components/site-image";
import { QuoteCallout, useJsonLd, usePageMeta } from "@/components/site-shell";
import { api } from "@/lib/api";
import { useSiteContent } from "@/lib/content";
import { getEmbedUrl, RichText } from "@/lib/rich-text";

export function TipsPostPage() {
  const { slug } = useParams();
  const { posts } = useSiteContent();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setPost(null);
    setError("");
    api(`/posts/${slug}`)
      .then((data) => {
        if (active) setPost(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.status === 404 ? "This article could not be found." : err.message);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const pageUrl = typeof window === "undefined" ? "" : window.location.href;
  const socialImage =
    post?.coverImageUrl && typeof window !== "undefined"
      ? new URL(post.coverImageUrl, window.location.origin).href
      : undefined;

  const canonicalUrl =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}${window.location.pathname}`;

  usePageMeta(
    post ? post.seoTitle || `${post.title} | PureCharge` : "Tips & Advice | PureCharge",
    post ? post.seoDescription || post.excerpt : undefined,
    {
      canonical: canonicalUrl,
      image: socialImage,
      imageAlt: post?.title,
      type: "article",
    },
  );

  const jsonLd = useMemo(
    () =>
      post
        ? {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.seoDescription || post.excerpt,
            image: socialImage,
            datePublished: post.createdAt,
            dateModified: post.updatedAt,
            author: { "@type": "Organization", name: post.author || "PureCharge Climate Systems" },
            mainEntityOfPage: pageUrl,
          }
        : { "@context": "https://schema.org", "@type": "BlogPosting", headline: "PureCharge tips" },
    [post, socialImage, pageUrl],
  );
  useJsonLd("post-jsonld", jsonLd);

  const related = useMemo(() => {
    if (!post) return [];
    const others = posts.filter((item) => item.slug !== post.slug);
    const sameCategory = others.filter((item) => item.category === post.category);
    return [...sameCategory, ...others].slice(0, 3);
  }, [posts, post]);

  if (error) {
    return (
      <>
        <section className="page-intro">
          <div className="content-width">
            <div className="page-heading">
              <p className="eyebrow">Tips &amp; advice</p>
              <h1>Article not found.</h1>
              <p>{error}</p>
            </div>
          </div>
        </section>
        <section className="page-section">
          <div className="content-width">
            <Link className="text-link" to="/tips">
              <ArrowLeft size={15} /> Back to all tips
            </Link>
          </div>
        </section>
      </>
    );
  }

  if (!post) {
    return (
      <section className="page-section">
        <div className="content-width">
          <p className="post-loading">Loading article…</p>
        </div>
      </section>
    );
  }

  const embedUrl = getEmbedUrl(post.videoUrl);
  const dateLabel = new Date(post.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <article className="post-article">
        <header className="post-header">
          <div className="content-width">
            <Link className="text-link post-back" to="/tips">
              <ArrowLeft size={15} /> Tips &amp; advice
            </Link>
            <span className="card-eyebrow">{post.category}</span>
            <h1>{post.title}</h1>
            <p className="post-excerpt">{post.excerpt}</p>
            <div className="post-meta">
              <span>
                <User size={14} /> {post.author}
              </span>
              <span>
                <CalendarDays size={14} /> {dateLabel}
              </span>
            </div>
            <ShareBar url={pageUrl} title={post.title} />
          </div>
        </header>

        <div className="content-width post-main">
          {embedUrl ? (
            <div className="post-video">
              <iframe
                src={embedUrl}
                title={post.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <SiteImage className="post-cover" src={post.coverImageUrl} alt="" />
          )}

          <RichText text={post.content} />

          {post.tags?.length > 0 && (
            <div className="post-tags">
              {post.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          )}

          <div className="post-share-bottom">
            <ShareBar url={pageUrl} title={post.title} />
          </div>

          <div className="post-cta">
            <div>
              <h2>Need this checked in your own home?</h2>
              <p>Tell us your suburb and what the unit is doing. We&apos;ll take it from there.</p>
            </div>
            <Link className="post-cta-link" to="/contact">
              Get a quotation <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section-band post-related">
          <div className="section-inner">
            <div className="section-topline">
              <div>
                <p className="eyebrow">Keep reading</p>
                <h2>More practical advice.</h2>
              </div>
              <Link className="text-link" to="/tips">
                All tips <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="post-grid">
              {related.map((item) => (
                <PostCard key={item.id} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <QuoteCallout />
    </>
  );
}
