import { useState } from "react";
import {
  AtSign,
  Check,
  Facebook,
  Instagram,
  Linkedin,
  Link2,
  MessageCircle,
  Twitter,
} from "lucide-react";

export function ShareBar({ url, title }) {
  const [copied, setCopied] = useState(false);
  const text = encodeURIComponent(`${title} ${url}`);

  const targets = [
    { label: "WhatsApp", icon: MessageCircle, href: `https://wa.me/?text=${text}` },
    {
      label: "Facebook",
      icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
      label: "X",
      icon: Twitter,
      href: `https://twitter.com/intent/tweet?text=${text}`,
    },
    {
      label: "Threads",
      icon: AtSign,
      href: `https://www.threads.net/intent/post?text=${text}`,
    },
    {
      label: "LinkedIn",
      icon: Linkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  return (
    <div className="share-bar" aria-label="Share this article">
      <span className="share-label">Share</span>
      {targets.map((target) => (
        <a
          key={target.label}
          className="share-button"
          href={target.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`Share on ${target.label}`}
          title={target.label}
        >
          <target.icon size={16} />
        </a>
      ))}
      <button
        type="button"
        className="share-button copy"
        onClick={() => void copyLink()}
        aria-label="Copy link for Instagram or anywhere else"
        title="Instagram / copy link"
      >
        <Instagram size={16} />
      </button>
      <button
        type="button"
        className="share-copy"
        onClick={() => void copyLink()}
        aria-label="Copy article link"
      >
        {copied ? <Check size={15} /> : <Link2 size={15} />}
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
