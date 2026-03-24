import { calculatePropertyAnalysis } from "@/lib/calculations";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { PropertyInput } from "@/lib/types";

export function PropertyList({ properties }: { properties: PropertyInput[] }) {
  return (
    <div className="space-y-4">
      {properties.map((property) => {
        const analysis = calculatePropertyAnalysis(property);
        return (
          <article
            key={property.id}
            className="rounded-[1.75rem] border border-[var(--border)] bg-white/70 p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h4 className="text-base font-semibold text-[var(--primary-strong)]">
                  {property.nom}
                </h4>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Revenus annuels {formatCurrency(analysis.revenuBrutAnnuel)} | NOI{" "}
                  {formatCurrency(analysis.noi)}
                </p>
              </div>
              <div className="rounded-2xl bg-[rgba(14,92,74,0.08)] px-4 py-3 text-sm">
                <div className="font-semibold text-[var(--primary)]">
                  Cashflow {formatCurrency(analysis.cashflowAnnuel)}
                </div>
                <div className="mt-1 text-[var(--muted)]">
                  Cap rate {formatPercent(analysis.capRate)}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
