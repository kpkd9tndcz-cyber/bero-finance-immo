"use client";

import { useMemo } from "react";
import { useAppDataContext } from "@/components/providers/app-data-provider";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import {
  buildProjectionRows,
  calculateBudgetSummary,
  calculateConsolidatedNetWorthSummary,
  calculatePortfolioCashflow,
} from "@/lib/calculations";
import { calculateDebtRatios } from "@/lib/debt-ratios";
import { formatCurrency, formatPercent } from "@/lib/format";

function toWeekly(monthly: number) {
  return (monthly * 12) / 52;
}

export function ExecutiveDashboardPage() {
  const { data } = useAppDataContext();
  const budget = calculateBudgetSummary(data.budget);
  const netWorth = calculateConsolidatedNetWorthSummary(data.valeurNette, data.residences);
  const cashflow = calculatePortfolioCashflow(data.budget, data.proprietes);
  const projections = buildProjectionRows(
    data.valeurNette,
    data.parametres,
    cashflow.cashflowConsolideAnnuel,
    data.proprietes,
    data.residences,
  );
  const credit = useMemo(() => {
    try {
      return calculateDebtRatios(data.credit);
    } catch {
      return null;
    }
  }, [data.credit]);

  return (
    <div>
      <PageHeader
        eyebrow="Executif"
        title="Dashboard executif"
        description="Lecture rapide des indicateurs les plus importants pour piloter votre budget, votre patrimoine et votre admissibilite."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric label="Revenus hebdo" value={toWeekly(budget.revenusMensuels)} />
        <Metric label="Depenses hebdo" value={toWeekly(budget.depensesMensuelles)} />
        <Metric label="Solde net mensuel" value={budget.surplusMensuel} />
        <Metric label="Cashflow consolide mensuel" value={cashflow.cashflowConsolideMensuel} />
        <Metric label="Valeur nette actuelle" value={netWorth.valeurNette} />
        <Metric label="Actifs totaux" value={netWorth.totalActifs} />
        <Metric label="Passifs totaux" value={netWorth.totalPassifs} />
        <Metric label="Solde net annuel" value={budget.surplusAnnuel} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <SectionCard title="Projection rapide" subtitle="Repere 2 ans, 5 ans et 10 ans.">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="text-[var(--muted)]">
                  <th className="px-4 py-3 font-medium">Horizon</th>
                  <th className="px-4 py-3 font-medium">Placements</th>
                  <th className="px-4 py-3 font-medium">Hypotheques</th>
                  <th className="px-4 py-3 font-medium">Valeur nette</th>
                </tr>
              </thead>
              <tbody>
                {projections.map((row) => (
                  <tr key={row.horizonAns} className="border-t border-[var(--border)]">
                    <td className="px-4 py-3 font-semibold text-[var(--primary-strong)]">{row.horizonAns} ans</td>
                    <td className="px-4 py-3">{formatCurrency(row.placementsProjetes)}</td>
                    <td className="px-4 py-3">{formatCurrency(row.soldesHypothecairesProjetes)}</td>
                    <td className="px-4 py-3 font-semibold text-[var(--primary)]">{formatCurrency(row.valeurNetteProjetee)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Credit" subtitle="Vue rapide de l'admissibilite actuelle.">
          {credit ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
              <Metric label="ABD / GDS" valueText={formatPercent(credit.gdsRatio)} />
              <Metric label="ATD / TDS" valueText={formatPercent(credit.tdsRatio)} />
              <Metric
                label="Verdict"
                valueText={credit.qualification.overallPass ? "Admissible" : "Non admissible"}
              />
            </div>
          ) : (
            <p className="text-sm text-[var(--muted)]">Le module credit n&apos;est pas encore suffisamment renseigne.</p>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  valueText,
}: {
  label: string;
  value?: number;
  valueText?: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/75 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-[var(--primary-strong)]">
        {typeof value === "number" ? formatCurrency(value) : valueText}
      </p>
    </div>
  );
}
