import logo from "@/assets/wf-logo-horizontal-claro-2.svg.asset.json";

// Single source for both header states and footer; replace this asset to update the brand.
export default function BrandLogo({ light = false }: { light?: boolean }) {
  return <img src={logo.url} alt="Wellyson Freitas — Consultor Imobiliário" width={1500} height={360} className={`h-14 w-[240px] md:h-16 md:w-[280px] object-contain ${light ? "brand-logo-light" : ""}`} />;
}