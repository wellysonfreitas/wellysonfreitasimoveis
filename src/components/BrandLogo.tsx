import logo from "@/assets/wf-logo-horizontal-claro-2.svg.asset.json";

// Single source for both header states and footer; replace this asset to update the brand.
export default function BrandLogo({ light = false }: { light?: boolean }) {
  return <img src={logo.url} alt="Wellyson Freitas — Consultor Imobiliário" width={1500} height={360} className={`h-12 w-[200px] md:w-[230px] object-contain ${light ? "brand-logo-light" : ""}`} />;
}