import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { filterProperties, isSegment, preloadPropertyCovers, segments, whatsappUrl, type Filters } from "@/data/properties";
import { useProperties } from "@/hooks/use-properties";
import PropertyCard from "./PropertyCard";

const presentations = {
  "Praia": { title: "Seu próximo endereço à beira-mar", text: "Imóveis no litoral de Pernambuco e em Maragogi para segunda residência ou investimento. Uma seleção para conciliar seu estilo de vida e seus objetivos patrimoniais." },
  "Cidade — Moradia": { title: "Espaço para viver melhor", text: "Apartamentos em Recife e região, com plantas que privilegiam conforto e praticidade. Encontre o endereço que combina com a sua rotina e o momento da sua família." },
  "Cidade — Investimento": { title: "Compactos com propósito", text: "Studios e apartamentos compactos urbanos em localizações estratégicas. Conheça os projetos e conte com orientação para avaliar cada oportunidade com clareza." },
};
function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  return <div className="min-w-0 space-y-1.5"><Label className="text-xs text-muted-foreground">{label}</Label><Select value={value || "all"} onValueChange={(v) => onChange(v === "all" ? "" : v)}><SelectTrigger aria-label={label} className="bg-card"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todos</SelectItem>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select></div>;
}
export default function PropertiesSection() {
  const [params, setParams] = useSearchParams();
  const selected = params.get("segmento");
  const initialSegment = selected && isSegment(selected) ? selected : "Praia";
  const [filters, setFilters] = useState<Filters>({ search: "", segmento: initialSegment, price: "", typology: "", region: "", status: "" });
  const [limit, setLimit] = useState(6);
  const [showFilters, setShowFilters] = useState(false);
  const properties = useProperties();
  useEffect(() => { preloadPropertyCovers(); }, []);
  useEffect(() => { if (selected && isSegment(selected)) setFilters((f) => ({ ...f, segmento: selected, region: "" })); }, [selected]);
  const update = (key: keyof Filters, value: string) => { setLimit(6); setFilters((f) => ({ ...f, [key]: value })); };
  const chooseSegment = (value: string) => {
    if (!isSegment(value)) return;
    setLimit(6); setFilters((f) => ({ ...f, segmento: value, region: "" }));
    setParams((previous) => { previous.set("segmento", value); return previous; }, { replace: true });
  };
  const results = filterProperties(properties, filters);
  const regions = [...new Set(properties.filter((p) => p.segmento === filters.segmento).map((p) => p.location))].sort();
  const presentation = presentations[filters.segmento];
  return <section id="imoveis" className="section-padding bg-background scroll-mt-20">
    <div className="container-narrow">
      <div className="text-center max-w-2xl mx-auto mb-10"><span className="text-primary text-xs uppercase font-medium">Portfólio selecionado</span><h2 className="font-serif text-3xl md:text-5xl mt-4 mb-5">Imóveis para o seu próximo capítulo</h2></div>
      <Tabs value={filters.segmento} onValueChange={chooseSegment} className="mb-10"><TabsList className="grid grid-cols-1 sm:grid-cols-3 w-full max-w-3xl mx-auto h-auto bg-secondary p-1 gap-1"><TabsTrigger value={segments[0]} className="py-3 data-[state=active]:bg-primary data-[state=active]:text-charcoal">Praia</TabsTrigger><TabsTrigger value={segments[1]} className="py-3 data-[state=active]:bg-primary data-[state=active]:text-charcoal">Cidade — Moradia</TabsTrigger><TabsTrigger value={segments[2]} className="py-3 data-[state=active]:bg-primary data-[state=active]:text-charcoal">Cidade — Investimento</TabsTrigger></TabsList></Tabs>
      <div className="max-w-2xl mb-8"><h3 className="font-serif text-2xl md:text-3xl mb-3">{presentation.title}</h3><p className="text-muted-foreground leading-relaxed">{presentation.text}</p></div>
      <div className="border-y border-border py-6 mb-7">
        <div className="flex gap-3"><div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Buscar empreendimento" placeholder="Nome, bairro, cidade ou praia" value={filters.search} onChange={(e) => update("search", e.target.value)} className="pl-10 bg-card" /></div><Button variant="outline" className="md:hidden" aria-label="Mostrar filtros" aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}><SlidersHorizontal /></Button></div>
        <div className={`${showFilters ? "grid" : "hidden"} md:grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 mt-4`}>
          <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Segmento</Label><Select value={filters.segmento} onValueChange={chooseSegment}><SelectTrigger aria-label="Segmento" className="bg-card"><SelectValue /></SelectTrigger><SelectContent>{segments.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
          <FilterSelect label="Faixa de preço" value={filters.price} onChange={(v) => update("price", v)} options={[{ value: "0:500000", label: "Até R$ 500 mil" }, { value: "500001:1000000", label: "R$ 500 mil a R$ 1 milhão" }, { value: "1000001:0", label: "Acima de R$ 1 milhão" }]} />
          <FilterSelect label="Tipologia" value={filters.typology} onChange={(v) => update("typology", v)} options={[{ value: "studio", label: "Studio" }, { value: "1", label: "1 quarto" }, { value: "2", label: "2 quartos" }, { value: "3+", label: "3 ou mais quartos" }]} />
          <FilterSelect label="Bairro / região" value={filters.region} onChange={(v) => update("region", v)} options={regions.map((r) => ({ value: r, label: r }))} />
          <FilterSelect label="Status" value={filters.status} onChange={(v) => update("status", v)} options={["Lançamento", "Em obra", "Pronto"].map((s) => ({ value: s, label: s }))} />
        </div>
        <div className="flex items-center justify-between gap-3 mt-4"><p className="text-sm text-muted-foreground" aria-live="polite">{results.length} {results.length === 1 ? "empreendimento encontrado" : "empreendimentos encontrados"}</p><Button variant="ghost" size="sm" onClick={() => { setFilters({ search: "", segmento: "Praia", price: "", typology: "", region: "", status: "" }); setParams({}, { replace: true }); setLimit(6); }}><X />Limpar filtros</Button></div>
      </div>
      {results.length ? <><div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{results.slice(0, limit).map((p) => <PropertyCard key={p.slug} property={p} />)}</div>{results.length > limit && <div className="text-center mt-8"><Button variant="outline" size="lg" onClick={() => setLimit(results.length)}>Ver mais {results.length - limit} opções</Button></div>}</> : <div className="text-center py-14"><h3 className="font-serif text-2xl mb-3">Vamos encontrar o imóvel certo para você.</h3><p className="text-muted-foreground mb-6">Nenhum empreendimento corresponde a esta seleção.</p><Button asChild className="btn-gold"><a href={whatsappUrl()} target="_blank" rel="noopener noreferrer"><MessageCircle />Atendimento personalizado</a></Button></div>}
    </div>
  </section>;
}
