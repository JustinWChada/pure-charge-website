import { useState } from "react";
import { CheckCircle2, ShieldCheck, Star } from "lucide-react";

import { Button } from "@/components/button";
import { LegalConsent } from "@/components/legal-consent";
import { api } from "@/lib/api";
import { useSettings, useSiteContent } from "@/lib/content";

function ReviewStars({ rating }) {
  return (
    <div className="star-row" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star key={value} className={value <= rating ? "" : "review-star-off"} />
      ))}
    </div>
  );
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function ReviewSection() {
  const { reviews = [], testimonials, services } = useSiteContent();
  const settings = useSettings();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const publishedReviews = [
    ...reviews.map((review) => ({
      key: `review-${review.id}`,
      name: review.name,
      area: review.area,
      service: review.service,
      rating: Number(review.rating),
      quote: review.review,
    })),
    ...testimonials.map((testimonial) => ({
      key: `testimonial-${testimonial.id}`,
      name: testimonial.name,
      area: testimonial.area,
      service: "",
      rating: null,
      quote: testimonial.quote,
    })),
  ];

  const averageRating = reviews.length
    ? reviews.reduce((total, review) => total + Number(review.rating), 0) / reviews.length
    : null;

  async function submitReview(event) {
    event.preventDefault();
    if (!rating) {
      setError("Please select a star rating.");
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      area: String(data.get("area") ?? ""),
      service: String(data.get("service") ?? ""),
      rating,
      review: String(data.get("review") ?? ""),
      consent: data.get("consent") === "on",
    };

    setStatus("sending");
    setError("");
    try {
      await api("/reviews", { method: "POST", body: JSON.stringify(values) });
      form.reset();
      setRating(0);
      setHoveredRating(0);
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send your review.");
    }
  }

  return (
    <section className="testimonials-section reviews-section" id="reviews">
      <div className="content-width">
        <div className="section-topline">
          <div>
            <p className="eyebrow">{settings.reviews_eyebrow ?? "Your experience matters"}</p>
            <h2>{settings.reviews_title ?? "Real feedback from our customers"}</h2>
            <p className="reviews-intro">
              {settings.reviews_text ??
                "Read what Harare customers say about our products and services, or share your own experience for our team to review."}
            </p>
          </div>
          <span className="rating-note">
            <span>★★★★★</span>{" "}
            {averageRating === null
              ? settings.rating_note
              : `${averageRating.toFixed(1)} from ${reviews.length} customer review${reviews.length === 1 ? "" : "s"}`}
          </span>
        </div>

        {publishedReviews.length > 0 ? (
          <div className="testimonials-grid">
            {publishedReviews.map((review) => (
              <article className="testimonial review-card" key={review.key}>
                {review.rating ? (
                  <ReviewStars rating={review.rating} />
                ) : (
                  <ReviewStars rating={5} />
                )}
                <blockquote>“{review.quote}”</blockquote>
                <div className="testimonial-author">
                  <span>{getInitials(review.name)}</span>
                  <p>
                    <strong>{review.name}</strong>
                    <small>{[review.service, review.area].filter(Boolean).join(" · ")}</small>
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="reviews-empty">
            {settings.reviews_empty_text ?? "No customer reviews have been published yet. Yours could be the first."}
          </p>
        )}

        <div className="review-form-panel">
          <div className="review-form-intro">
            <p className="eyebrow">Customer feedback</p>
            <h3>{settings.reviews_form_title ?? "Share your experience"}</h3>
            <p>
              {settings.reviews_form_text ??
                "Tell us about the product or service you received. We check every review before publishing it."}
            </p>
            <span className="review-moderation-note">
              <ShieldCheck size={16} /> Reviewed by PureCharge before publishing
            </span>
          </div>

          <form className="quote-form review-form" onSubmit={submitReview}>
            <div className="form-grid">
              <label className="form-field">
                <span>Your full name</span>
                <input name="name" autoComplete="name" maxLength={120} required />
              </label>
              <label className="form-field">
                <span>
                  Your area <em>Optional</em>
                </span>
                <input
                  name="area"
                  autoComplete="address-level2"
                  maxLength={120}
                  placeholder="e.g. Borrowdale"
                />
              </label>
              <label className="form-field">
                <span>
                  Product or service <em>Optional</em>
                </span>
                <input
                  name="service"
                  maxLength={120}
                  list="review-service-options"
                  placeholder="e.g. AC supply & installation"
                />
                <datalist id="review-service-options">
                  {services.map((service) => (
                    <option key={service.id} value={service.title} />
                  ))}
                </datalist>
              </label>
              <fieldset className="form-field review-rating-field">
                <legend>Your rating</legend>
                <div className="review-rating" onMouseLeave={() => setHoveredRating(0)}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={value <= (hoveredRating || rating) ? "selected" : ""}
                      aria-label={`${value} star${value === 1 ? "" : "s"}`}
                      aria-pressed={rating === value}
                      onMouseEnter={() => setHoveredRating(value)}
                      onFocus={() => setHoveredRating(value)}
                      onBlur={() => setHoveredRating(0)}
                      onClick={() => setRating(value)}
                    >
                      <Star size={25} />
                    </button>
                  ))}
                  <span>{rating ? `${rating}/5` : "Select a rating"}</span>
                </div>
              </fieldset>
              <label className="form-field full-width">
                <span>Your review</span>
                <textarea
                  name="review"
                  rows={4}
                  minLength={10}
                  maxLength={2000}
                  placeholder="What did you receive, and how was your experience?"
                  required
                />
              </label>
              <LegalConsent purpose="to moderate this review and, if approved, publish my name, area, service, rating and review" />
            </div>
            <div className="form-submit-row">
              <Button type="submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Submit review"}
              </Button>
              <p>Your name, area, rating, and review may be shown if the review is approved.</p>
            </div>
            {status === "sent" && (
              <div className="form-ready" role="status">
                <CheckCircle2 size={19} />
                <span>Thank you. Your review has been sent to our team and will appear after approval.</span>
              </div>
            )}
            {status === "error" && (
              <p className="form-error" role="alert">
                {error} Please try again.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
