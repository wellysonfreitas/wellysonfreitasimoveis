CREATE TABLE public.property_segments (
 slug text PRIMARY KEY,
 property_name text NOT NULL,
 segmento text NOT NULL CHECK (segmento IN ('Praia', 'Cidade — Moradia', 'Cidade — Investimento'))
);
GRANT SELECT ON public.property_segments TO anon, authenticated;
GRANT ALL ON public.property_segments TO service_role;
ALTER TABLE public.property_segments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public portfolio classification" ON public.property_segments FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.property_segments (slug, property_name, segmento) VALUES
('costa-dos-coqueiros', 'Costa dos Coqueiros', 'Praia'),
('orla-praia-dos-carneiros', 'Orla Praia dos Carneiros', 'Praia'),
('habita-praia-do-cupe', 'Habitá Praia do Cupe', 'Praia'),
('boulevard-praia-dos-carneiros', 'Boulevard Praia dos Carneiros', 'Praia'),
('costa-azul', 'Costa Azul', 'Praia'),
('costa-do-mar', 'Costa do Mar', 'Praia'),
('nature-eco-residencia', 'Naturê Eco Residência', 'Praia'),
('tropi-eco-residencia', 'Tropí Eco Residência', 'Praia'),
('aurum-hall', 'Aurum Hall', 'Cidade — Moradia'),
('beira-mar-piedade-prince', 'Beira Mar Piedade Prince', 'Cidade — Moradia'),
('splendore-boa-viagem', 'Splendore Boa Viagem', 'Cidade — Moradia'),
('palacio-das-videiras', 'Palácio das Videiras', 'Cidade — Moradia'),
('raizes', 'Raízes', 'Cidade — Moradia'),
('praca-dos-aracas', 'Praça dos Araçás', 'Cidade — Moradia'),
('parc-college', 'Parc College', 'Cidade — Moradia'),
('millennium-urban-home', 'Millennium Urban Home', 'Cidade — Investimento'),
('elevare-smart-home', 'Elevare Smart Home', 'Cidade — Investimento'),
('isa-melo', 'Isa Melo', 'Cidade — Moradia'),
('ilha-do-retiro-boulevard', 'Ilha do Retiro Boulevard', 'Cidade — Moradia'),
('nomar-carneiros', 'Nomar Carneiros', 'Praia'),
('cais-eco-residencia', 'Cais Eco Residência', 'Praia'),
('solina-praia-dos-carneiros', 'Solina Praia dos Carneiros', 'Praia'),
('gran-resort-maragogi', 'Gran Resort Maragogi', 'Praia'),
('duna-beira-mar', 'Duna Beira Mar', 'Praia'),
('ykarua-wellness-home', 'Ykaruá Wellness Home', 'Praia'),
('maragogi-privilege-residence', 'Maragogi Privilège Residence', 'Praia'),
('aura-beira-mar', 'Aurá Beira-Mar', 'Praia'),
('sunset-beach-hall', 'Sunset Beach Hall', 'Praia'),
('green-sea-oceanique', 'Green Sea Oceanique', 'Praia'),
('marano-beira-mar', 'Marano Beira-Mar', 'Praia'),
('koa', 'KOA', 'Praia'),
('mauna', 'Mauna', 'Praia'),
('nau-home-resort', 'Nau Home Resort', 'Praia');
CREATE TABLE public.leads (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL,
 phone text NOT NULL,
 interest text NOT NULL,
 property_slug text REFERENCES public.property_segments(slug),
 property_name text,
 message text,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.leads TO service_role;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
CREATE INDEX leads_phone_created_at_idx ON public.leads(phone, created_at DESC);
CREATE INDEX leads_property_slug_idx ON public.leads(property_slug);
CREATE FUNCTION public.submit_lead(p_name text, p_phone text, p_interest text, p_message text DEFAULT '', p_property_slug text DEFAULT NULL, p_honeypot text DEFAULT '') RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE normalized_phone text; origin_name text; lead_id uuid;
BEGIN
 normalized_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
 IF char_length(trim(coalesce(p_name,''))) NOT BETWEEN 2 AND 100 OR char_length(coalesce(p_phone,'')) > 25 OR normalized_phone !~ '^(55)?[1-9][0-9][0-9]{8,9}$' THEN
  RAISE EXCEPTION 'Informe nome e telefone com DDD válidos.';
 END IF;
 IF p_interest IS NULL OR p_interest NOT IN ('Investimento no litoral', 'Moradia na cidade', 'Compacto na cidade para investimento') OR char_length(coalesce(p_message,'')) > 1000 OR coalesce(p_honeypot,'') <> '' THEN
  RAISE EXCEPTION 'Verifique as informações do formulário.';
 END IF;
 IF p_property_slug IS NOT NULL THEN
  SELECT property_name INTO origin_name FROM public.property_segments WHERE slug=p_property_slug;
  IF origin_name IS NULL THEN RAISE EXCEPTION 'Empreendimento inválido.'; END IF;
 END IF;
 PERFORM pg_advisory_xact_lock(hashtext(normalized_phone));
 IF (SELECT count(*) FROM public.leads WHERE phone=normalized_phone AND created_at > now()-interval '1 hour') >= 3 THEN
  RAISE EXCEPTION 'Você já enviou seu contato. Aguarde um pouco para enviar novamente.';
 END IF;
 INSERT INTO public.leads(name, phone, interest, message, property_slug, property_name)
 VALUES(trim(p_name), normalized_phone, p_interest, nullif(trim(coalesce(p_message,'')),''), p_property_slug, origin_name) RETURNING id INTO lead_id;
 RETURN lead_id;
END;
$$;
REVOKE ALL ON FUNCTION public.submit_lead(text,text,text,text,text,text) FROM public;
GRANT EXECUTE ON FUNCTION public.submit_lead(text,text,text,text,text,text) TO anon, authenticated, service_role;
COMMENT ON TABLE public.leads IS 'Private contact requests, consultable by the project owner in Lovable Cloud. No visitor may read leads.';