import { IconPlus } from "@/components/ui/icons";

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.q} className="group py-1">
          <summary className="flex cursor-pointer items-center justify-between gap-6 rounded-lg py-4 text-left text-[17px] font-medium">
            {f.q}
            <IconPlus width={20} height={20} className="chev flex-none text-muted transition-transform duration-300" />
          </summary>
          <p className="pr-10 pb-5 leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
