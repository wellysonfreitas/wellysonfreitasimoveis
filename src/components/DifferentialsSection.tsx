import { UserCheck, MapPinned, FileCheck } from "lucide-react";
export default function DifferentialsSection() {
  const items = [{ icon: UserCheck, title: "Atendimento personalizado" }, { icon: MapPinned, title: "Seleção alinhada ao seu objetivo" }, { icon: FileCheck, title: "Acompanhamento até o contrato" }];
  return <section id="servicos" className="bg-charcoal text-cream py-8 md:py-10"><div className="container-narrow grid md:grid-cols-3 gap-6">{items.map((i) => <div key={i.title} className="flex items-center gap-3"><i.icon className="h-6 w-6 text-primary shrink-0" /><h2 className="font-serif text-lg">{i.title}</h2></div>)}</div></section>;
}
