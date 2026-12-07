import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function FaqAccordion({ items, defaultOpen = null }) {
  const [openId, setOpenId] = useState(defaultOpen);

  if (items.length === 0) {
    return <p className="faq-empty">No questions match that search yet.</p>;
  }

  return (
    <div className="faq-list">
      {items.map((faq) => {
        const open = openId === faq.id;
        return (
          <article className={open ? "faq-item open" : "faq-item"} key={faq.id}>
            <button
              type="button"
              className="faq-question"
              aria-expanded={open}
              onClick={() => setOpenId(open ? null : faq.id)}
            >
              <span>{faq.question}</span>
              <ChevronDown size={18} className="faq-chevron" />
            </button>
            {open && (
              <div className="faq-answer">
                <p>{faq.answer}</p>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
