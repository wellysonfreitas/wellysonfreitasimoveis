import { Link } from "react-router-dom";
import { MapPin, MessageCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import PropertyGallery from "./PropertyGallery";
import { formatPrice, whatsappUrl, type Property } from "@/data/properties";

export default function PropertyCard({ property, showSegment = false }: { property: Property; showSegment?: boolean }) {
  return <article className="card-elegant overflow-hidden flex flex-col border border-border transition-shadow duration-300 hover:shadow-xl">
    <PropertyGallery property={property} />
    <div className="p-5 md:p-6 flex flex-col flex-1 gap-3">
      <h3 className="font-serif text-2xl leading-snug"><Link to={`/empreendimento/${property.slug}`}>{property.name}</Link></h3>
      {showSegment && <p className="text-primary text-xs uppercase font-medium">{property.segmento}</p>}
      <p className="text-sm text-muted-foreground flex items-start gap-2"><MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary" />{property.location}</p>
      {(property.bedrooms || property.area) && <p className="text-sm text-muted-foreground">{[property.bedrooms, property.area].filter(Boolean).join(" • ")}</p>}
      {property.startingPrice != null && <p className="text-primary font-semibold text-base">{formatPrice(property.startingPrice)}</p>}
      {property.highlight && <p className="bg-secondary border-l-2 border-primary px-3 py-2 text-sm leading-relaxed">{property.highlight}</p>}
      <p className="text-sm text-muted-foreground leading-relaxed">{property.description}</p>
      <div className="grid grid-cols-2 gap-2 mt-auto pt-3">
        <Button asChild variant="outline" className="px-2"><Link to={`/empreendimento/${property.slug}`}>Ver detalhes<ArrowRight /></Link></Button>
        <Button asChild className="btn-gold px-2"><a href={whatsappUrl(property.name)} target="_blank" rel="noopener noreferrer"><MessageCircle />WhatsApp</a></Button>
      </div>
    </div>
  </article>;
}