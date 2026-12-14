import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import type { Property } from "@/data/properties";

export default function PropertyGallery({ property, detail = false }: { property: Property; detail?: boolean }) {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!api) return;
    const update = () => setIndex(api.selectedScrollSnap());
    update(); api.on("select", update);
    return () => { api.off("select", update); };
  }, [api]);
  return <div className={`relative overflow-hidden bg-charcoal ${detail ? "aspect-[4/3] md:aspect-[16/9]" : "aspect-[4/3]"}`}>
    <Carousel setApi={setApi} opts={{ loop: true }} className="h-full [&>div:first-child]:h-full">
      <CarouselContent className="ml-0 h-full">
        {property.images.map((src, i) => <CarouselItem key={src} className="pl-0 h-full relative">
          {detail ? <><img src={src} alt="" aria-hidden="true" width={1200} height={900} loading={i === 0 ? "eager" : "lazy"} className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110" /><img src={src} alt={`${property.name} — foto ${i + 1}`} width={1200} height={900} loading={i === 0 ? "eager" : "lazy"} className="relative w-full h-full object-contain" /></> : <Link to={`/empreendimento/${property.slug}`} aria-label={`Ver ${property.name}`} className="block h-full"><img src={src} alt={`${property.name} — foto ${i + 1}`} width={800} height={600} loading={i === 0 ? "eager" : "lazy"} className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]" /></Link>}
        </CarouselItem>)}
      </CarouselContent>
      {property.images.length > 1 && <><CarouselPrevious aria-label={`Foto anterior de ${property.name}`} onPointerDown={(e) => e.stopPropagation()} className="left-3 bg-background/95 h-10 w-10 border-border" /><CarouselNext aria-label={`Próxima foto de ${property.name}`} onPointerDown={(e) => e.stopPropagation()} className="right-3 bg-background/95 h-10 w-10 border-border" /></>}
      <span className="absolute bottom-3 right-3 bg-charcoal/80 text-cream px-3 py-1 text-xs rounded-sm" aria-live="polite">{index + 1} / {property.images.length}</span>
    </Carousel>
    {!detail && property.status && <span className="absolute top-3 left-3 bg-forest text-cream px-3 py-1.5 text-xs rounded-sm">{property.status}</span>}
  </div>;
}