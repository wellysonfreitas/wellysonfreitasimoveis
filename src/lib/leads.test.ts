import { describe, it, expect } from "vitest";
import { interestForSegment, interests, leadSchema, leadWhatsappUrl } from "./leads";

const lead = { name: "Pessoa de teste", phone: "(81) 99999-9999", interest: interests[0], message: "Quero conhecer o imóvel." };
describe("short contact form", () => {
  it("accepts only the three requested interests", () => {
    expect(interests).toHaveLength(3);
    expect(leadSchema.safeParse({ ...lead, interest: "Outro" }).success).toBe(false);
    expect(interestForSegment("Cidade — Investimento")).toBe("Compacto na cidade para investimento");
  });
  it("requires a valid phone with DDD", () => {
    expect(leadSchema.safeParse(lead).success).toBe(true);
    expect(leadSchema.safeParse({ ...lead, phone: "1234" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, phone: "00000000000" }).success).toBe(false);
  });
  it("allows an omitted message and rejects blank names", () => {
    expect(leadSchema.safeParse({ ...lead, message: undefined }).success).toBe(true);
    expect(leadSchema.safeParse({ ...lead, name: " " }).success).toBe(false);
  });
  it("includes the selected property in the optional WhatsApp conversation", () => {
    const url = new URL(leadWhatsappUrl(lead, "Praça dos Araçás"));
    expect(url.searchParams.get("text")).toContain("Empreendimento: Praça dos Araçás");
    expect(url.searchParams.get("text")).toContain("Telefone: (81) 99999-9999");
  });
});