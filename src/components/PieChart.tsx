type Slice = { label: string; value: number; color: string };

export default function PieChart({ title, slices }: { title: string; slices: Slice[] }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  let start = 0;
  const parts = slices.map((s) => {
    const end = start + (total ? (s.value / total) * 100 : 0);
    const part = `${s.color} ${start}% ${end}%`;
    start = end;
    return part;
  });

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-xl font-bold">{title}</h2>
      <div
        role="img"
        aria-label={title}
        className="mx-auto h-44 w-44 rounded-full"
        style={{ background: total ? `conic-gradient(${parts.join(", ")})` : "#e5e7eb" }}
      />
      <ul className="mt-4 space-y-1">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="h-4 w-4 rounded" style={{ background: s.color }} />
            {s.label}: {s.value}
          </li>
        ))}
      </ul>
      <p className="mt-2 border-t border-gold pt-2 font-bold">Total: {total}</p>
    </section>
  );
}