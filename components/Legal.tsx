export function Legal({ title, updated, sections }: { title: string; updated: string; sections: [string, string][] }) {
  return (
    <div className="container-page pt-6 max-w-[820px]">
      <h1 className="font-extrabold text-[28px] tracking-[-.02em]">{title}</h1>
      <p className="text-[12.5px] text-ink-3 mt-1">Обновлено: {updated}</p>
      <div className="mt-5 space-y-4">
        {sections.map(([h, p]) => (
          <section key={h}>
            <h2 className="font-bold text-[16px]">{h}</h2>
            <p className="text-[13.5px] text-ink-2 mt-1.5 leading-relaxed">{p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
