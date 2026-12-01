import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/button";
import { useSiteContent } from "@/lib/content";

export function EquipmentGrid({ compact = false }) {
  const { equipment, settings } = useSiteContent();
  const popularCapacity = settings.popular_capacity ?? "";

  return (
    <div className={compact ? "equipment-grid equipment-grid-compact" : "equipment-grid"}>
      {equipment.map((unit) => (
        <article
          key={unit.id}
          className={unit.capacity === popularCapacity ? "equipment-card popular" : "equipment-card"}
        >
          {unit.capacity === popularCapacity && <span className="popular-label">Most popular</span>}
          <p className="card-eyebrow">Capacity</p>
          <h3>{unit.capacity}</h3>
          <p className="equipment-price">
            <span>$</span>
            {unit.price}
          </p>
          <p className="equipment-price-note">Unit only · VAT inclusive</p>
          <p className="equipment-room">{unit.room}</p>
          <ul>
            {unit.features.map((feature) => (
              <li key={feature}>
                <Check size={14} />
                {feature}
              </li>
            ))}
          </ul>
          <Button
            asChild
            variant={unit.capacity === popularCapacity ? "default" : "outline"}
            className="equipment-action"
          >
            <Link to={`/contact?capacity=${encodeURIComponent(unit.capacity)}`}>
              Request this unit <ArrowUpRight size={14} />
            </Link>
          </Button>
        </article>
      ))}
    </div>
  );
}
