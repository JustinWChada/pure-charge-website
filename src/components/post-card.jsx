import { ArrowRight, PlayCircle } from "lucide-react";
import { Link } from "react-router-dom";

import { SiteImage } from "@/components/site-image";

const fallbackCover = "/images/purecharge-service-maintenance.jpg";

export function PostCard({ post }) {
  return (
    <Link className="post-card" to={`/tips/${post.slug}`}>
      <div className="post-media">
        <SiteImage src={post.coverImageUrl || fallbackCover} alt="" />
        {post.videoUrl && (
          <span className="post-media-badge">
            <PlayCircle size={14} /> Video
          </span>
        )}
      </div>
      <div className="post-copy">
        <span className="card-eyebrow">{post.category}</span>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <span className="text-link">
          Read &amp; share <ArrowRight size={15} />
        </span>
      </div>
    </Link>
  );
}
