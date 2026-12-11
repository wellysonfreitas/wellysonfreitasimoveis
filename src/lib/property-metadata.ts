export interface ShareProperty { name: string; slug: string; description: string }
const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function propertyMetadataHtml(html: string, property: ShareProperty, image: string, baseUrl: string) {
  const title = `${property.name} | Wellyson Freitas Imóveis`;
  const url = `${baseUrl.replace(/\/$/, "")}/empreendimento/${property.slug}`;
  let output = html.replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`);
  const updates: [string, string, string][] = [["name", "description", property.description], ["property", "og:title", title], ["property", "og:description", property.description], ["property", "og:url", url], ["property", "og:image", image], ["name", "twitter:title", title], ["name", "twitter:description", property.description], ["name", "twitter:image", image]];
  for (const [attribute, key, value] of updates) {
    const tag = `<meta ${attribute}="${key}" content="${escape(value)}" />`;
    const pattern = new RegExp(`<meta\\s+${attribute}="${key}"[^>]*>`, "g");
    output = pattern.test(output) ? output.replace(pattern, tag) : output.replace("</head>", `${tag}\n</head>`);
  }
  output = output.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${escape(url)}" />`);
  output = output.replace(/<meta property="og:image:(width|height)"[^>]*>/g, "");
  return output;
}