import { z } from "zod";
import type { Segment } from "@/data/properties";

export const interests = ["Investimento no litoral", "Moradia na cidade", "Compacto na cidade para investimento"] as const;
export const leadSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(100),
  phone: z.string().max(25).refine((value) => /^(55)?[1-9]\d\d{8,9}$/.test(value.replace(/\D/g, "")), "Informe um telefone válido com DDD."),
  interest: z.enum(interests, { errorMap: () => ({ message: "Selecione seu interesse." }) }),
  message: z.string().trim().max(1000).optional(),
});
export const interestForSegment = (segment: Segment) => interests[segment === "Praia" ? 0 : segment === "Cidade — Moradia" ? 1 : 2];
export function leadWhatsappUrl(lead: z.infer<typeof leadSchema>, propertyName?: string) {
  const text = `Olá Wellyson! Vim pelo site.\nNome: ${lead.name}\nTelefone: ${lead.phone}\nInteresse: ${lead.interest}${propertyName ? `\nEmpreendimento: ${propertyName}` : ""}${lead.message ? `\nMensagem: ${lead.message}` : ""}`;
  return `https://wa.me/5581981509195?text=${encodeURIComponent(text)}`;
}