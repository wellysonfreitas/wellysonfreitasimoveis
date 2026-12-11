import { it, expect } from "vitest";
import { propertyMetadataHtml } from "./property-metadata";

it("provides property-specific crawler metadata without changing the app entry point", () => {
  const html = '<head><title>Home</title><meta property="og:title" content="Home" /><link rel="canonical" href="https://example.com/" /></head><script src="/assets/app.js"></script>';
  const result = propertyMetadataHtml(html, { name: "Praça dos Araçás", slug: "praca-dos-aracas", description: "Cordeiro, Recife" }, "https://example.com/property.jpg", "https://example.com");
  expect(result).toContain('content="Praça dos Araçás | Wellyson Freitas Imóveis"');
  expect(result).toContain('content="https://example.com/property.jpg"');
  expect(result).toContain('href="https://example.com/empreendimento/praca-dos-aracas"');
  expect(result).toContain('<script src="/assets/app.js"></script>');
});