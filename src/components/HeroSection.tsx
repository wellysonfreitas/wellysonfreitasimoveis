import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroBg from "@/assets/hero-bg.jpg";
import { properties, whatsappUrl } from "@/data/properties";

export default function HeroSection() {
  return <section className="relative min-h-[calc(100svh-48px)] flex items-center justify-center overflow-hidden bg-charcoal py-28 md:py-32">
    <img src={heroBg} alt="Imóveis no litoral de Pernambuco" width={1920} height={1280} fetchPriority="high" loading="eager" className="absolute inset-0 w-full h-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-b from-charcoal/45 via-charcoal/55 to-charcoal/75" />
    <div className="relative z-10 container-narrow text-center w-full"><div className="max-w-4xl mx-auto">
      <span className="inline-block px-4 py-2 mb-6 text-xs font-medium uppercase bg-charcoal/80 text-cream border border-primary/60 rounded-sm">Consultoria Imobiliária • Recife & Litoral de PE</span>
      <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-medium leading-tight text-cream mb-6">Encontre o imóvel ideal para <span className="italic text-primary">morar ou investir</span> em Pernambuco.</h1>
      <p className="text-base md:text-xl text-cream/90 max-w-2xl mx-auto mb-8 leading-relaxed">Apartamentos, studios, lançamentos e imóveis no litoral — selecionados para quem busca qualidade de vida, patrimônio e oportunidades de investimento.</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center"><Button asChild size="lg" className="btn-gold h-12 px-7"><a href="#imoveis">Encontrar meu imóvel<ArrowRight /></a></Button><Button asChild variant="outline" size="lg" className="h-12 bg-charcoal/25 border-cream/60 text-cream hover:bg-cream hover:text-charcoal px-7"><a href={whatsappUrl()} target="_blank" rel="noopener noreferrer"><MessageCircle />Falar com um especialista</a></Button></div>
      <p className="mt-7 text-sm text-cream/85"><strong className="text-cream">{properties.length}</strong> empreendimentos selecionados · CRECI 23.117</p>
    </div></div>
  </section>;
}
