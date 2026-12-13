REVOKE ALL ON TABLE public.leads FROM anon, authenticated;
GRANT ALL ON TABLE public.leads TO service_role;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.property_segments FROM anon, authenticated;
GRANT SELECT ON TABLE public.property_segments TO anon, authenticated;