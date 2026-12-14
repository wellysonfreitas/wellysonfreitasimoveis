import { describe, expect, it } from "vitest";
import { bedroomTypes, filterProperties, formatAreaText, formatPrice, properties, segments, type Filters } from "./properties";

const filters: Filters = { search: "", segmento: "Praia", price: "", typology: "", region: "", status: "" };
const byName = (name: string) => properties.find((property) => property.name === name);

describe("portfolio rules", () => {
  it("preserves exactly 33 existing properties without additions", () => {
    expect(properties).toHaveLength(33);
    expect(new Set(properties.map((p) => p.slug)).size).toBe(33);
  });
  it.each(["Vale Caxangá Golf Club", "Estilo Boa Viagem", "Wave Boa Viagem", "Pátio Camino", "Pátio Solare", "Vale dos Guararapes", "Pátio Horí", "Morata Living", "Viva Paineiras", "Candeias Life Club", "Vila Giovanna"])("removes %s from all portfolio consumers", (name) => {
    expect(properties.some((p) => p.name === name)).toBe(false);
  });
  it("assigns every property to exactly one of the three segments", () => {
    expect(segments).toEqual(["Praia", "Cidade — Moradia", "Cidade — Investimento"]);
    expect(properties.filter((p) => p.segmento === "Praia")).toHaveLength(22);
    expect(properties.filter((p) => p.segmento === "Cidade — Moradia")).toHaveLength(9);
    expect(properties.filter((p) => p.segmento === "Cidade — Investimento").map((p) => p.name)).toEqual(["Millennium Urban Home", "Elevare Smart Home"]);
  });
  it.each([
    ["Aurá Beira-Mar", 295000],
    ["Ykaruá Wellness Home", 394980],
    ["Green Sea Oceanique", 435342.26],
    ["Maragogi Privilège Residence", 365041.14],
    ["Millennium Urban Home", 371145],
    ["Elevare Smart Home", 319000],
  ])("uses the confirmed starting price for %s", (name, price) => {
    expect(byName(name)?.startingPrice).toBe(price);
  });
  it("uses the confirmed Millennium typology prices", () => {
    expect(byName("Millennium Urban Home")?.typologies.map((t) => t.startingPrice)).toEqual([371145, 614000]);
  });
  it("uses the confirmed Elevare typology prices without missing values", () => {
    expect(byName("Elevare Smart Home")?.typologies.map((t) => t.startingPrice)).toEqual([319000, 369000, 555000]);
  });
  it.each([
    ["Marano Beira-Mar", 509000, "Em obra"],
    ["KOA", 349000, "Lançamento"],
    ["Mauna", 229000, "Em obra"],
    ["Nau Home Resort", 279000, "Lançamento"],
  ])("adds the confirmed price and status to %s", (name, price, status) => {
    expect(byName(name)?.startingPrice).toBe(price);
    expect(byName(name)?.status).toBe(status);
  });
  it("formats every price as a starting price, including cents", () => {
    expect(formatPrice(419000)?.replace(/\u00a0/g, " ")).toBe("A partir de R$ 419.000");
    expect(formatPrice(435342.26)?.replace(/\u00a0/g, " ")).toBe("A partir de R$ 435.342,26");
    expect(formatPrice(365041.14)?.replace(/\u00a0/g, " ")).toBe("A partir de R$ 365.041,14");
    expect(formatPrice(undefined)).toBeUndefined();
  });
  it("keeps the Green Sea furnishing highlight", () => {
    expect(byName("Green Sea Oceanique")?.highlight).toBe("Todas as unidades serão entregues mobiliadas e decoradas");
  });
  it("keeps Ykaruá delivery unconfirmed and removes the former exact date", () => {
    expect(byName("Ykaruá Wellness Home")?.delivery).toBe("a confirmar");
    expect(byName("Ykaruá Wellness Home")?.fullDescription).not.toContain("dezembro de 2030");
  });
  it("contains the complete Costa do Mar leisure list and corrected delivery", () => {
    expect(byName("Costa do Mar")?.amenities).toEqual([
      "Complexo aquático com mais de 1.000 m² e Aquaplay Kids",
      "Beach lounge",
      "Drink lounge",
      "Academia com vista para o mar",
      "Espaço kids",
      "Playground",
      "Sala de jogos teen",
      "Arena com 5 quadras de areia",
      "Concierge 24h",
      "Lavanderia",
      "Transporte elétrico até a praia",
      "Acesso ao Centro da Villa Carneiros (5 restaurantes e empório)",
    ]);
    expect(byName("Costa do Mar")?.delivery).toBe("2º semestre de 2026");
  });
  it("searches all three segments together when a search term is present", () => {
    const result = filterProperties(properties, { ...filters, search: "PE" });
    expect(new Set(result.map((p) => p.segmento))).toEqual(new Set(segments));
    expect(filterProperties(properties, { ...filters, search: "Millennium" }).map((p) => p.name)).toEqual(["Millennium Urban Home"]);
  });
  it("keeps ordinary browsing within the selected segment", () => {
    expect(filterProperties(properties, filters).every((p) => p.segmento === "Praia")).toBe(true);
  });
  it("combines search, region, status, typology and price", () => {
    const result = filterProperties(properties, { ...filters, search: "cuPE", region: "Praia do Cupe, Porto de Galinhas - PE", status: "Em obra", typology: "3+", price: "1000001:0" });
    expect(result.map((p) => p.name)).toEqual(["Habitá Praia do Cupe"]);
    expect(filterProperties(properties, { ...filters, search: "inexistente" })).toHaveLength(0);
  });
  it("standardizes decimal commas and spacing before square metres", () => {
    expect(formatAreaText("24.96 a 79.12m²")).toBe("24,96 a 79,12 m²");
    expect(formatAreaText("Studios de 24.48m² e Garden de 34.81m²")).toBe("Studios de 24,48 m² e Garden de 34,81 m²");
    expect(formatAreaText("Complexo de 1.600m²")).toBe("Complexo de 1.600 m²");
    expect(properties.every((p) => !/\d(m²|m2)/.test(`${p.area} ${p.description} ${p.fullDescription ?? ""}`))).toBe(true);
    expect(properties.every((p) => p.typologies.every((t) => !/\d(m²|m2)/.test(t.area ?? "")))).toBe(true);
  });
  it("does not confuse suite counts with bedroom counts", () => {
    expect(bedroomTypes("3 quartos, 2 suítes")).toEqual(["3+"]);
    expect(bedroomTypes("2 a 6 quartos")).toEqual(["2", "3+"]);
    expect(bedroomTypes("Studio, 1 e 2 quartos")).toEqual(["studio", "1", "2"]);
  });
  it("has registered photos for every remaining property", () => {
    expect(properties.filter((p) => p.images.length === 0).map((p) => p.name)).toEqual([]);
  });
});
