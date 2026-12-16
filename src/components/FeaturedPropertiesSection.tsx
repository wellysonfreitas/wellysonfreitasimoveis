import { featuredProperties } from "@/data/properties";
import { useProperties } from "@/hooks/use-properties";
import PropertyCard from "./PropertyCard";

export default function FeaturedPropertiesSection() {
  const properties = featuredProperties(useProperties());
  return <section aria-labelledby="destaques-title" className="section-padding bg-background">
    <div className="container-narrow">
      <div className="text-center max-w-2xl mx-auto mb-10"><h2 id="destaques-title" className="font-serif text-3xl md:text-5xl">Destaques</h2></div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{properties.map((property) => <PropertyCard key={property.slug} property={property} />)}</div>
    </div>
  </section>;
}