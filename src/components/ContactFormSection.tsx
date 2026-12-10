import { useState } from "react";
import { CheckCircle2, Send, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { interests, leadSchema, interestForSegment, leadWhatsappUrl } from "@/lib/leads";
import type { Property } from "@/data/properties";

export function LeadForm({ property }: { property?: Property }) {
  const [form, setForm] = useState({ name: "", phone: "", interest: property ? interestForSegment(property.segmento) : "", message: "" });
  const [honeypot, setHoneypot] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const change = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError("");
    const parsed = leadSchema.safeParse(form);
    if (!parsed.success) { setError(parsed.error.errors[0]?.message ?? "Verifique seus dados."); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc("submit_lead", { p_name: parsed.data.name, p_phone: parsed.data.phone, p_interest: parsed.data.interest, p_message: parsed.data.message ?? "", p_property_slug: property?.slug ?? undefined, p_honeypot: honeypot });
      if (error || !data) throw new Error("Não foi possível salvar seu contato. Tente novamente em instantes.");
      setSaved(true);
    } catch (error) { setError(error instanceof Error ? error.message : "Não foi possível salvar seu contato. Tente novamente."); }
    finally { setLoading(false); }
  };
  const id = property?.slug ?? "geral";
  const parsed = leadSchema.safeParse(form);
  if (saved && parsed.success) return <div role="status" className="text-center py-8"><CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-4" /><h3 className="font-serif text-2xl mb-3">Seu contato foi recebido.</h3><p className="text-muted-foreground mb-6">Retornarei para entender o que você procura. Se preferir conversar agora, continue no WhatsApp.</p><Button asChild className="btn-gold"><a href={leadWhatsappUrl(parsed.data, property?.name)} target="_blank" rel="noopener noreferrer"><MessageCircle />Continuar no WhatsApp</a></Button></div>;
  return <form onSubmit={submit} className="space-y-5">
    {property && <p className="text-sm border-b border-border pb-4 text-muted-foreground">Interesse em <strong className="text-foreground">{property.name}</strong></p>}
    <div className="hidden" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></label></div>
    <div className="space-y-2"><Label htmlFor={`nome-${id}`}>Nome</Label><Input id={`nome-${id}`} name="nome" autoComplete="name" value={form.name} onChange={(e) => change("name", e.target.value)} placeholder="Seu nome" maxLength={100} required /></div>
    <div className="space-y-2"><Label htmlFor={`telefone-${id}`}>Telefone / WhatsApp</Label><Input id={`telefone-${id}`} name="telefone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => change("phone", e.target.value)} placeholder="(81) 99999-9999" maxLength={25} required /></div>
    <div className="space-y-2"><Label htmlFor={`interesse-${id}`}>Tipo de interesse</Label><Select value={form.interest} onValueChange={(v) => change("interest", v)}><SelectTrigger id={`interesse-${id}`} className="h-auto min-h-10 text-left [&>span]:whitespace-normal"><SelectValue placeholder="Selecione seu interesse" /></SelectTrigger><SelectContent>{interests.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent></Select></div>
    <div className="space-y-2"><Label htmlFor={`mensagem-${id}`}>Mensagem (opcional)</Label><Textarea id={`mensagem-${id}`} name="mensagem" value={form.message} onChange={(e) => change("message", e.target.value)} maxLength={1000} rows={3} placeholder="O que você procura?" /></div>
    {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
    <Button disabled={loading} type="submit" className="btn-gold w-full h-12"><Send />{loading ? "Salvando seu contato..." : "Quero receber um contato"}</Button>
    <p className="text-xs text-muted-foreground leading-relaxed">Ao enviar, você autoriza meu contato sobre o seu interesse imobiliário. Seus dados não são exibidos publicamente.</p>
  </form>;
}
export default function ContactFormSection() {
  return <section id="contato" className="section-padding bg-secondary/30 scroll-mt-20"><div className="container-narrow grid lg:grid-cols-5 gap-10 items-start"><div className="lg:col-span-2"><span className="text-primary text-xs uppercase font-medium">Fale comigo</span><h2 className="font-serif text-3xl md:text-4xl mt-4 mb-5">Prefere que eu entre em contato com você?</h2><p className="text-muted-foreground leading-relaxed">Conte o que você procura. Retornarei para apresentar uma seleção alinhada ao seu momento.</p></div><div className="lg:col-span-3 bg-card border border-border rounded-lg p-6 md:p-9"><LeadForm /></div></div></section>;
}
