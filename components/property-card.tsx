import Link from "next/link";
import {
  formatArea,
  formatPrice,
  propertyTypeLabel,
  type Property,
} from "../lib/properties";
import { PropertyImage } from "./property-image";

type PropertyCardProps = {
  property: Property;
};

export function PropertyCard({ property }: PropertyCardProps) {
  return (
    <article className="property-card">
      <Link
        className="property-card__link"
        href={`/bat-dong-san/${property.id}/`}
        aria-label={`Xem chi tiết: ${property.title}`}
      >
        <div className="property-card__image">
          <PropertyImage
            src={property.images[0]}
            alt={property.title}
            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
          />
          <span className="property-card__type">
            {propertyTypeLabel(property.type)}
          </span>
        </div>
        <div className="property-card__body">
          <p className="property-card__location">
            {property.location.displayText}
          </p>
          <h3>{property.title}</h3>
          <div className="property-card__details">
            <span>{formatArea(property.areaM2)}</span>
            <strong>{formatPrice(property)}</strong>
          </div>
        </div>
      </Link>
    </article>
  );
}
