import { describe, expect, it } from "vitest";
import { bedroomTypes, filterProperties, formatPrice, properties, segments, type Filters } from "./properties";

const filters: Filters = { search: "", segmento: "Praia", price: "", typology: "", region: "", status: "" };
describe("portfolio rules", () => {
  it("preserves exactly 33 existing properties without additions", () => {
    expect(properties).toHaveLength(33);
    expect(new Set(properties.map((p) => p.slug)).size).toBe(33);
    expect(properties.find((p) => p.name === "Ykaruá Wellness Home")?.startingPrice).toBe(394272);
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
  it("keeps registered prices and typology prices", () => {
    const elevare = properties.find((p) => p.name === "Elevare Smart Home");
    expect(elevare?.startingPrice).toBe(309000);
    expect(elevare?.typologies.map((t) => t.startingPrice)).toEqual([309000, 359000, 545000]);
    expect(properties.find((p) => p.name === "Millennium Urban Home")?.typologies.map((t) => t.startingPrice)).toEqual([316000, 579000]);
    expect(properties.find((p) => p.name === "Splendore Boa Viagem")?.startingPrice).toBe(914000);
  });
  it("formats prices as starting prices and omits unregistered prices", () => {
    expect(formatPrice(419000)?.replace(/\u00a0/g, " ")).toBe("A partir de R$ 419.000");
    expect(formatPrice(undefined)).toBeUndefined();
    expect(properties.find((p) => p.name === "KOA")?.startingPrice).toBeUndefined();
  });
  it("combines search, region, status, typology, price and segment", () => {
    const result = filterProperties(properties, { ...filters, search: "cuPE", region: "Praia do Cupe, Porto de Galinhas - PE", status: "Em obra", typology: "3+", price: "1000001:0" });
    expect(result.map((p) => p.name)).toEqual(["Habitá Praia do Cupe"]);
    expect(filterProperties(properties, { ...filters, search: "inexistente" })).toHaveLength(0);
  });
  it("does not confuse suite counts with bedroom counts", () => {
    expect(bedroomTypes("3 quartos, 2 suítes")).toEqual(["3+"]);
    expect(bedroomTypes("2 a 6 quartos")).toEqual(["2", "3+"]);
    expect(bedroomTypes("Studio, 1 e 2 quartos")).toEqual(["studio", "1", "2"]);
  });
  it("has registered photos for every remaining property", () => { expect(properties.filter((p) => p.images.length === 0).map((p) => p.name)).toEqual([]); });
});