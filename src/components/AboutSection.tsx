import { ShieldCheck, Compass, Handshake, Instagram, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { whatsappUrl } from "@/data/properties";
import consultantPhoto from "@/assets/consultant-photo.jpg";

export default function AboutSection() {
  const facts = [{ icon: ShieldCheck, value: "CRECI 23.117" }, { icon: Compass, value: "Recife & Litoral" }, { icon: Handshake, value: "Atendimento 1:1" }];
  return <section id="sobre" className="section-padding bg-background scroll-mt-20"><div className="container-narrow grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
    <div className="aspect-[3/4] w-full max-w-sm mx-auto lg:mx-0"><img src={consultantPhoto} alt="Wellyson Freitas — consultor imobiliário" width={600} height={800} loading="lazy" className="w-full h-full object-cover object-[center_25%] rounded-lg shadow-xl" /></div>
    <div><span className="text-primary text-xs uppercase font-medium">Sobre o consultor</span><h2 className="font-serif text-3xl md:text-5xl mt-4 mb-6">Wellyson Freitas</h2><div className="text-muted-foreground leading-relaxed space-y-4"><p>Sou Wellyson Freitas, consultor imobiliário com CRECI 23.117. Atendo em Recife e no litoral de Pernambuco, ajudando você a escolher um imóvel que faça sentido para morar, investir ou aproveitar como segunda residência.</p><p>Meu atendimento é próximo e personalizado: escuto seus objetivos, apresento uma seleção criteriosa e acompanho você da escolha à assinatura do contrato, com transparência e orientação sobre financiamento quando necessário.</p></div>
      <div className="grid grid-cols-3 gap-3 border-y border-border py-5 my-7">{facts.map((f) => <div key={f.value} className="text-center"><f.icon className="w-5 h-5 text-primary mx-auto mb-2" /><span className="text-xs md:text-sm font-medium">{f.value}</span></div>)}</div>
      <div className="flex flex-wrap gap-3"><Button asChild className="btn-gold"><a href={whatsappUrl()} target="_blank" rel="noopener noreferrer"><MessageCircle />Falar comigo</a></Button><Button asChild variant="link" className="px-0 whitespace-normal text-left"><a href="https://www.instagram.com/wellysonfreitasimoveis/" target="_blank" rel="noopener noreferrer"><Instagram />@wellysonfreitasimoveis</a></Button></div>
    </div></div></section>;
}
