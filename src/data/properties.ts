import records from "./property-records.json";

export const segments = ["Praia", "Cidade — Moradia", "Cidade — Investimento"] as const;
export type Segment = (typeof segments)[number];
export type PropertyStatus = "Lançamento" | "Em obra" | "Pronto";
export interface Typology { type: string; area?: string; startingPrice?: number }
export interface Property {
  slug: string; name: string; location: string; segmento: Segment;
  description: string; fullDescription?: string; highlight?: string; images: string[];
  status?: PropertyStatus; bedrooms?: string; area?: string; startingPrice?: number;
  typologies: Typology[]; amenities: string[]; builder?: string; delivery?: string;
  condominium?: number; distances: string[]; mapUrl?: string;
}

const images = import.meta.glob("/src/assets/**/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" }) as Record<string, string>;
const assetPointers = import.meta.glob("/src/assets/properties/**/*.asset.json", { eager: true, import: "default" }) as Record<string, { url: string }>;
const portfolioImages = { ...images, ...Object.fromEntries(Object.entries(assetPointers).map(([path, asset]) => [path, asset.url])) };
export const featuredSlugs = ["sense-beach-hall", "green-sea-oceanique", "ykarua-wellness-home", "maragogi-privilege-residence", "naya-maragogi", "aura-beira-mar"] as const;
export function featuredProperties(items: Property[]) {
  return featuredSlugs.map((slug) => items.find((property) => property.slug === slug)).filter((property): property is Property => Boolean(property));
}
export function isSegment(value: string): value is Segment { return segments.some((s) => s === value); }
export const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function formatAreaText(value?: string) {
  if (!value) return value;
  return value
    .replace(/(\d{1,3})\.(\d{1,2})(?=\s*(?:m²|m2|a\b|e\b))/gi, "$1,$2")
    .replace(/(\d(?:[.,]\d+)?)\s*(?:m²|m2)/gi, "$1 m²");
}
export const properties: Property[] = records.map((record) => ({
  ...record,
  description: formatAreaText(record.description),
  fullDescription: formatAreaText(record.fullDescription),
  area: formatAreaText(record.area),
  typologies: record.typologies.map((typology) => ({ ...typology, area: formatAreaText(typology.area) })),
  segmento: isSegment(record.segmento) ? record.segmento : "Praia",
  status: record.status === "Lançamento" || record.status === "Em obra" || record.status === "Pronto" ? record.status : undefined,
  startingPrice: record.startingPrice ?? undefined,
  builder: record.builder ?? undefined, delivery: record.delivery ?? undefined,
  condominium: record.condominium ?? undefined, mapUrl: record.mapUrl ?? undefined,
  images: record.gallery
    ? Object.entries(portfolioImages).filter(([path]) => path.includes(`/properties/${record.gallery}/`)).sort(([a], [b]) => a.localeCompare(b)).map(([, url]) => url)
    : record.imageFiles.map((file) => images[`/src/assets/${file}`]).filter((url): url is string => Boolean(url)),
}));

export function formatPrice(price?: number | null) {
  return price == null ? undefined : `A partir de ${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: Number.isInteger(price) ? 0 : 2 }).format(price)}`;
}
export function bedroomTypes(value = "") {
  const normalized = normalize(value);
  const result = /studio|flat/.test(normalized) ? ["studio"] : [];
  const bedroomText = normalized.includes("quarto") ? normalized.slice(0, normalized.lastIndexOf("quarto") + 6) : normalized;
  const range = bedroomText.match(/(\d)\s+a\s+(\d)\s+quartos/);
  const values = range ? Array.from({ length: Number(range[2]) - Number(range[1]) + 1 }, (_, i) => Number(range[1]) + i) : [...bedroomText.matchAll(/\d/g)].map((m) => Number(m[0]));
  for (const number of values) { const key = number >= 3 ? "3+" : String(number); if (!result.includes(key)) result.push(key); }
  return result;
}
export interface Filters { search: string; segmento: Segment; price: string; typology: string; region: string; status: string }
export function filterProperties(items: Property[], filters: Filters) {
  const terms = normalize(filters.search).trim().split(/\s+/).filter(Boolean);
  return items.filter((p) => {
    if (!terms.length && p.segmento !== filters.segmento) return false;
    if (!terms.every((term) => normalize(`${p.name} ${p.location}`).includes(term))) return false;
    if (filters.region && p.location !== filters.region) return false;
    if (filters.status && p.status !== filters.status) return false;
    if (filters.typology && !bedroomTypes(p.bedrooms).includes(filters.typology)) return false;
    if (filters.price) {
      if (p.startingPrice == null) return false;
      const [min, max] = filters.price.split(":").map(Number);
      if (p.startingPrice < min || (max > 0 && p.startingPrice > max)) return false;
    }
    return true;
  });
}
export const whatsappUrl = (name?: string) => `https://wa.me/5581981509195?text=${encodeURIComponent(name ? `Olá, vim pelo site e gostaria de saber mais sobre o empreendimento ${name}` : "Olá, vim pelo site e gostaria de saber mais sobre imóveis")}`;
let preloaded = false;
export function preloadPropertyCovers() {
  if (preloaded || typeof window === "undefined") return;
  preloaded = true;
  for (const property of properties) { if (property.images[0]) { const image = new Image(); image.src = property.images[0]; } }
}