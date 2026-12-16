import { it, expect } from "vitest";
import { propertyPagesPlugin } from "../../property-pages-plugin";

it("emits an individual static document and preview image for every remaining property", () => {
  const plugin = propertyPagesPlugin();
  const hook = plugin.generateBundle;
  if (!hook || typeof hook === "function") throw new Error("Expected ordered generation hook");
  const emitted: { fileName: string; source: string | Uint8Array }[] = [];
  const context = { emitFile: (file: { fileName: string; source: string | Uint8Array }) => { emitted.push(file); return file.fileName; } };
  const bundle = { "index.html": { type: "asset", source: '<head><title>Home</title><link rel="canonical" href="https://wellysonfreitasimoveis.netlify.app/" /></head><script src="/assets/app.js"></script>' } };
  Reflect.apply(hook.handler, context, [{}, bundle, true]);
  expect(emitted.filter((f) => f.fileName.startsWith("empreendimento/"))).toHaveLength(39);
  expect(emitted.filter((f) => f.fileName.startsWith("property-previews/"))).toHaveLength(33);
  const praca = emitted.find((f) => f.fileName === "empreendimento/praca-dos-aracas/index.html");
  expect(praca?.source).toContain('<title>Praça dos Araçás | Wellyson Freitas Imóveis</title>');
  expect(praca?.source).toContain('content="https://wellysonfreitasimoveis.netlify.app/property-previews/praca-dos-aracas');
  expect(praca?.source).toContain('/assets/app.js');
  const sitemap = emitted.find((f) => f.fileName === "sitemap.xml");
  expect(sitemap?.source).toContain('/empreendimento/praca-dos-aracas');
  expect(sitemap?.source).not.toContain('vale-caxanga');
  for (const slug of ["sense-beach-hall", "naya-maragogi", "makai-acqua-resort", "auguri-carneiros", "beach-class-manguinhos", "my-beach-experience"]) {
    const document = emitted.find((file) => file.fileName === `empreendimento/${slug}/index.html`);
    expect(document?.source).toContain('/__l5e/assets-v1/');
    expect(document?.source).toContain(`/empreendimento/${slug}`);
    expect(sitemap?.source).toContain(`/empreendimento/${slug}`);
  }
});