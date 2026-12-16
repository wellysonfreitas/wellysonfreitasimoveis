import type { Plugin } from "vite";
import fs from "node:fs";
import path from "node:path";
import { propertyMetadataHtml, type ShareProperty } from "./src/lib/property-metadata";

interface Record extends ShareProperty { gallery?: string; imageFiles: string[] }
export function propertyPagesPlugin(): Plugin {
  const records: Record[] = JSON.parse(fs.readFileSync(path.resolve("src/data/property-records.json"), "utf8"));
  const rootHtml = () => fs.readFileSync(path.resolve("index.html"), "utf8");
  const baseUrl = () => rootHtml().match(/<link rel="canonical" href="([^"]+)"/)?.[1].replace(/\/$/, "") ?? "https://wellysonfreitasimoveis.lovable.app";
  const cover = (record: Record) => {
    if (!record.gallery) return path.resolve("src/assets", record.imageFiles[0]);
    const directory = path.resolve("src/assets/properties", record.gallery);
    return path.join(directory, fs.readdirSync(directory).filter((name) => /\.(jpg|jpeg|png|webp)(\.asset\.json)?$/.test(name)).sort((a, b) => a.localeCompare(b))[0]);
  };
  return {
    name: "property-pages", enforce: "post",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url ?? "").split("?")[0];
        const record = records.find((r) => pathname === `/empreendimento/${r.slug}` || pathname === `/empreendimento/${r.slug}/`);
        if (!record || !req.headers.accept?.includes("text/html")) return next();
        try {
          const file = cover(record);
          const image = file.endsWith(".asset.json") ? `${baseUrl()}${JSON.parse(fs.readFileSync(file, "utf8")).url}` : `${baseUrl()}/${path.relative(process.cwd(), file)}`;
          const html = await server.transformIndexHtml(pathname, propertyMetadataHtml(rootHtml(), record, image, baseUrl()));
          res.statusCode = 200; res.setHeader("Content-Type", "text/html"); res.end(html);
        } catch (error) { next(error); }
      });
    },
    generateBundle: {
      order: "post",
      handler(_options, bundle) {
        const index = bundle["index.html"];
        if (!index || index.type !== "asset") return;
        const html = String(index.source);
        for (const record of records) {
          const file = cover(record);
          let image: string;
          if (file.endsWith(".asset.json")) {
            image = `${baseUrl()}${JSON.parse(fs.readFileSync(file, "utf8")).url}`;
          } else {
            const imageName = `property-previews/${record.slug}${path.extname(file)}`;
            this.emitFile({ type: "asset", fileName: imageName, source: fs.readFileSync(file) });
            image = `${baseUrl()}/${imageName}`;
          }
          this.emitFile({ type: "asset", fileName: `empreendimento/${record.slug}/index.html`, source: propertyMetadataHtml(html, record, image, baseUrl()) });
        }
        this.emitFile({ type: "asset", fileName: "sitemap.xml", source: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["", ...records.map((r) => `empreendimento/${r.slug}`)].map((route) => `<url><loc>${baseUrl()}/${route}</loc></url>`).join("")}</urlset>` });
      },
    },
  };
}