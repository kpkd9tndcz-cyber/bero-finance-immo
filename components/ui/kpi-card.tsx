import { formatCurrency } from "@/lib/format";

export function KpiCard({
  label,
  value,
  tone = "default",
  helper,
}: {
  label: string;
  value: number;
  tone?: "default" | "positive" | "negative";
  helper?: string;
}) {
  const toneClass =
    tone === "positive"
      ? "text-[var(--success)]"
      : tone === "negative"
        ? "text-[var(--danger)]"
        : "text-[var(--primary-strong)]";

  return (
    <article className="glass-panel rounded-[1.75rem] p-5">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className={`mt-3 text-2xl font-semibold sm:text-3xl ${toneClass}`}>
        {formatCurrency(value)}
      </p>
      {helper ? <p className="mt-2 text-xs text-[var(--muted)]">{helper}</p> : null}
    </article>
  );
}
