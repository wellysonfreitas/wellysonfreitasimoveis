import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MessageCircle, Check, MapPin } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PropertyGallery from "@/components/PropertyGallery";
import PropertyCard from "@/components/PropertyCard";
import { LeadForm } from "@/components/ContactFormSection";
import { Button } from "@/components/ui/button";
import { formatPrice, whatsappUrl } from "@/data/properties";
import { useProperties } from "@/hooks/use-properties";
import NotFound from "./NotFound";

export default function PropertyDetail() {
  const { slug } = useParams();
  const properties = useProperties();
  const property = properties.find((p) => p.slug === slug);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!property) return;
    const previous = document.title;
    document.title = `${property.name} | Wellyson Freitas Imóveis`;
    const selectors = ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:image"]'];
    const values = [property.description, document.title, property.description, new URL(property.images[0] ?? "", window.location.origin).href];
    const old = selectors.map((selector) => document.querySelector(selector)?.getAttribute("content"));
    selectors.forEach((selector, i) => document.querySelector(selector)?.setAttribute("content", values[i]));
    return () => { document.title = previous; selectors.forEach((selector, i) => { if (old[i]) document.querySelector(selector)?.setAttribute("content", old[i]); }); };
  }, [slug, property?.name]);
  if (!property) return <NotFound />;
  const related = properties.filter((p) => p.slug !== property.slug && p.segmento === property.segmento).slice(0, 3);
  const hasTypologyPrices = property.typologies.some((t) => t.startingPrice != null);
  return <div className="bg-background min-h-screen"><Header solid /><main className="pt-28 pb-24 md:pb-0"><div className="container-narrow">
    <Button asChild variant="ghost" className="mb-6 -ml-4"><Link to={`/?segmento=${encodeURIComponent(property.segmento)}#imoveis`}><ArrowLeft />Voltar aos imóveis</Link></Button>
    <PropertyGallery key={property.slug} property={property} detail />
    <div className="grid lg:grid-cols-3 gap-10 py-10 md:py-14">
      <div className="lg:col-span-2 space-y-9"><div>{property.status && <span className="inline-block bg-forest text-cream text-xs px-3 py-1.5 rounded-sm mb-4">{property.status}</span>}<h1 className="font-serif text-3xl md:text-5xl mb-4">{property.name}</h1><p className="text-muted-foreground flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" />{property.location}</p>{property.startingPrice != null && <p className="text-primary text-2xl font-semibold mt-6">{formatPrice(property.startingPrice)}</p>}{property.highlight && <p className="bg-secondary border-l-2 border-primary px-4 py-3 mt-5 leading-relaxed">{property.highlight}</p>}</div>
      <section><h2 className="font-serif text-2xl mb-4">Sobre o empreendimento</h2><p className="text-muted-foreground leading-relaxed whitespace-pre-line">{property.fullDescription || property.description}</p></section>
      {(property.bedrooms || property.area || property.typologies.length > 0) && <section><h2 className="font-serif text-2xl mb-4">Tipologias</h2>{property.typologies.length ? <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr className="border-b border-border"><th className="py-3 pr-4 font-medium">Tipo</th>{property.typologies.some((t) => t.area) && <th className="py-3 pr-4 font-medium">Metragem</th>}{hasTypologyPrices && <th className="py-3 font-medium">Valor</th>}</tr></thead><tbody>{property.typologies.map((t) => <tr key={t.type} className="border-b border-border"><td className="py-4 pr-4">{t.type}</td>{property.typologies.some((t) => t.area) && <td className="py-4 pr-4">{t.area}</td>}{hasTypologyPrices && <td className="py-4 text-primary">{formatPrice(t.startingPrice)}</td>}</tr>)}</tbody></table></div> : <p className="text-muted-foreground">{[property.bedrooms, property.area].filter(Boolean).join(" • ")}</p>}</section>}
      {property.amenities.length > 0 && <section><h2 className="font-serif text-2xl mb-4">Lazer e infraestrutura</h2><ul className="grid grid-cols-2 gap-x-4 gap-y-3">{property.amenities.map((a) => <li key={a} className="flex items-center gap-2 text-sm text-muted-foreground"><Check className="h-4 w-4 text-primary shrink-0" />{a}</li>)}</ul></section>}
      {(property.builder || property.delivery || property.condominium != null || property.distances.length > 0 || property.mapUrl) && <section><h2 className="font-serif text-2xl mb-4">Informações práticas</h2><dl className="space-y-3 text-sm">{property.builder && <div><dt className="text-muted-foreground">Construtora</dt><dd>{property.builder}</dd></div>}{property.delivery && <div><dt className="text-muted-foreground">{property.delivery === "a confirmar" ? "Entrega" : "Previsão de entrega"}</dt><dd>{property.delivery}</dd></div>}{property.condominium != null && <div><dt className="text-muted-foreground">Condomínio</dt><dd>{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(property.condominium)}</dd></div>}{property.distances.map((d) => <div key={d}><dt className="text-muted-foreground">Localização</dt><dd>{d}</dd></div>)}</dl>{property.mapUrl && <Button asChild variant="outline" className="mt-5"><a href={property.mapUrl} target="_blank" rel="noopener noreferrer"><MapPin />Ver localização</a></Button>}</section>}
      </div>
      <aside id="interesse" className="scroll-mt-24"><div className="lg:sticky lg:top-28 border border-border rounded-lg bg-card p-6"><h2 className="font-serif text-2xl mb-5">Vamos conversar sobre este imóvel?</h2><LeadForm key={property.slug} property={property} /></div></aside>
    </div>
    {related.length > 0 && <section className="border-t border-border py-12"><h2 className="font-serif text-3xl mb-7">Outros imóveis para você</h2><div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{related.map((p) => <PropertyCard key={p.slug} property={p} />)}</div></section>}
  </div></main><Footer /><div className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur-md"><div className="container-narrow py-3 flex items-center justify-between gap-3"><span className="hidden md:block font-serif text-xl">{property.name}</span><div className="flex gap-2 w-full md:w-auto"><Button asChild variant="outline" className="flex-1 md:flex-none"><a href="#interesse">Receber contato</a></Button><Button asChild className="btn-gold flex-1 md:flex-none"><a href={whatsappUrl(property.name)} target="_blank" rel="noopener noreferrer"><MessageCircle />WhatsApp</a></Button></div></div></div></div>;
}
