import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/button";
import { useSiteContent } from "@/lib/content";

export function EquipmentGrid({ compact = false }) {
  const { acUnits } = useSiteContent();

  return (
    <div className={compact ? "equipment-grid equipment-grid-compact" : "equipment-grid"}>
      {acUnits.map((unit) => (
        <article key={unit.id} className={unit.popular ? "equipment-card popular" : "equipment-card"}>
          {unit.popular && <span className="popular-label">Most popular</span>}
          <p className="card-eyebrow">Capacity</p>
          <h3>{unit.btuRating.toLocaleString()} BTU</h3>
          <p className="equipment-price">
            <span>$</span>
            {unit.priceUsd}
          </p>
          <p className="equipment-price-note">Unit only · VAT inclusive</p>
          <p className="equipment-room">{unit.description}</p>
          <ul>
            {unit.features.map((feature) => (
              <li key={feature}>
                <Check size={14} />
                {feature}
              </li>
            ))}
          </ul>
          <Button asChild variant={unit.popular ? "default" : "outline"} className="equipment-action">
            <Link to={`/contact?capacity=${unit.btuRating}`}>
              Request this unit <ArrowUpRight size={14} />
            </Link>
          </Button>
        </article>
      ))}
    </div>
  );
}
