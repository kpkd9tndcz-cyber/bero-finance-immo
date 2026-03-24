import type { AlertItem } from "@/lib/types";

const toneMap = {
  info: "border-[rgba(176,122,63,0.2)] bg-[rgba(176,122,63,0.08)]",
  attention: "border-[rgba(180,76,63,0.2)] bg-[rgba(180,76,63,0.08)]",
  succes: "border-[rgba(24,121,78,0.2)] bg-[rgba(24,121,78,0.08)]",
};

export function AlertList({ alerts }: { alerts: AlertItem[] }) {
  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <article
          key={alert.id}
          className={`rounded-2xl border px-4 py-4 ${toneMap[alert.niveau]}`}
        >
          <p className="text-sm font-semibold text-[var(--primary-strong)]">{alert.titre}</p>
          <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{alert.message}</p>
        </article>
      ))}
    </div>
  );
}
