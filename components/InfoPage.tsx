import Link from "next/link";
import { Icon } from "@/lib/icons";

export function InfoPage({ title, intro, blocks, cta }: {
  title: string;
  intro: string;
  blocks: { title: string; text: string; icon?: string }[];
  cta?: { label: string; href: string };
}) {
  return (
    <div className="container-page pt-6 max-w-[920px]">
      <h1 className="font-extrabold text-[28px] sm:text-[32px] tracking-[-.02em]">{title}</h1>
      <p className="text-[14px] text-ink-2 mt-2 leading-relaxed max-w-[700px]">{intro}</p>
      <div className="grid sm:grid-cols-2 gap-3 mt-5">
        {blocks.map((b) => (
          <div key={b.title} className="card p-4">
            <span className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Icon name={(b.icon ?? "check") as never} size={18} />
            </span>
            <div className="font-bold text-[14.5px] mt-2.5">{b.title}</div>
            <p className="text-[13px] text-ink-2 mt-1 leading-relaxed">{b.text}</p>
          </div>
        ))}
      </div>
      {cta && (
        <Link href={cta.href} className="btn btn-primary h-11 px-6 mt-5 text-[14px] inline-flex">{cta.label}</Link>
      )}
    </div>
  );
}
