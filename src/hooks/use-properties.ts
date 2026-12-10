import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { isSegment, properties, type Property } from "@/data/properties";

export function useProperties(): Property[] {
  const { data } = useQuery({
    queryKey: ["portfolio-segments"], staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("property_segments").select("slug, segmento");
      if (error) throw error;
      return data;
    },
  });
  return properties.map((p) => {
    const segmento = data?.find((row) => row.slug === p.slug)?.segmento;
    return segmento && isSegment(segmento) ? { ...p, segmento } : p;
  });
}