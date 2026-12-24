type Slice = { label: string; value: number; color: string };

export default function PieChart({ slices }: { slices: Slice[] }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  let start = 0;
  const parts = slices.map((s) => {
    const end = start + (total ? (s.value / total) * 100 : 0);
    const part = `${s.color} ${start}% ${end}%`;
    start = end;
    return part;
  });

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div
        role="img"
        aria-label="Members by life status"
        className="h-44 w-44 rounded-full"
        style={{ background: total ? `conic-gradient(${parts.join(", ")})` : "#e5e7eb" }}
      />
      <ul className="space-y-2">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="h-4 w-4 rounded" style={{ background: s.color }} />
            {s.label}: {s.value}
          </li>
        ))}
      </ul>
    </div>
  );
}