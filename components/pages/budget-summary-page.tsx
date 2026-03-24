"use client";

import { useAppDataContext } from "@/components/providers/app-data-provider";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import {
  calculateBudgetSummary,
  calculateConsolidatedNetWorthSummary,
  calculatePortfolioCashflow,
} from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";

function toWeekly(monthly: number) {
  return (monthly * 12) / 52;
}

export function BudgetSummaryPage() {
  const { data } = useAppDataContext();
  const summary = calculateBudgetSummary(data.budget);
  const portfolioCashflow = calculatePortfolioCashflow(data.budget, data.proprietes);
  const netWorth = calculateConsolidatedNetWorthSummary(data.valeurNette, data.residences);

  const rows = [
    {
      label: "Revenus",
      weekly: toWeekly(summary.revenusMensuels),
      monthly: summary.revenusMensuels,
      annual: summary.revenusMensuels * 12,
    },
    {
      label: "Charges proprietes personnelles",
      weekly: toWeekly(summary.details.proprietesPersonnellesMensuelles),
      monthly: summary.details.proprietesPersonnellesMensuelles,
      annual: summary.details.proprietesPersonnellesMensuelles * 12,
    },
    {
      label: "Autres charges personnelles",
      weekly: toWeekly(summary.details.chargesPersonnellesMensuelles),
      monthly: summary.details.chargesPersonnellesMensuelles,
      annual: summary.details.chargesPersonnellesMensuelles * 12,
    },
    {
      label: "Depenses totales",
      weekly: toWeekly(summary.depensesMensuelles),
      monthly: summary.depensesMensuelles,
      annual: summary.depensesMensuelles * 12,
    },
    {
      label: "Solde net",
      weekly: toWeekly(summary.surplusMensuel),
      monthly: summary.surplusMensuel,
      annual: summary.surplusAnnuel,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Resume budget"
        title="Synthese du budget personnel"
        description="Vue simple des totaux hebdomadaires, mensuels et annuels a partir des donnees de l'onglet Budget."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric label="Revenus hebdo" value={toWeekly(summary.revenusMensuels)} />
        <Metric label="Revenus mensuels" value={summary.revenusMensuels} />
        <Metric label="Depenses hebdo" value={toWeekly(summary.depensesMensuelles)} />
        <Metric label="Depenses mensuelles" value={summary.depensesMensuelles} />
        <Metric label="Solde net hebdo" value={toWeekly(summary.surplusMensuel)} />
        <Metric label="Solde net mensuel" value={summary.surplusMensuel} />
        <Metric label="Solde net annuel" value={summary.surplusAnnuel} />
        <Metric label="Proprietes personnelles mensuelles" value={summary.details.proprietesPersonnellesMensuelles} />
      </div>

      <SectionCard
        title="Vue comparative"
        subtitle="Comparaison rapide entre le budget saisi, le resume synthese et la lecture du dashboard."
        className="mt-6"
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Metric label="Budget revenus mensuels" value={summary.revenusMensuels} />
          <Metric label="Budget depenses mensuelles" value={summary.depensesMensuelles} />
          <Metric label="Dashboard cashflow personnel" value={portfolioCashflow.cashflowPersonnelMensuel} />
          <Metric label="Dashboard cashflow consolide" value={portfolioCashflow.cashflowConsolideMensuel} />
          <Metric label="Resume solde net mensuel" value={summary.surplusMensuel} />
          <Metric label="Resume solde net hebdo" value={toWeekly(summary.surplusMensuel)} />
          <Metric label="Valeur nette actuelle" value={netWorth.valeurNette} />
          <Metric label="Actifs totaux actuels" value={netWorth.totalActifs} />
        </div>
      </SectionCard>

      <SectionCard
        title="Tableau de synthese"
        subtitle="Tous les chiffres proviennent du budget actuel et sont recalcules automatiquement."
        className="mt-6"
      >
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="text-[var(--muted)]">
                <th className="px-4 py-3 font-medium">Categorie</th>
                <th className="px-4 py-3 font-medium">Hebdo</th>
                <th className="px-4 py-3 font-medium">Mensuel</th>
                <th className="px-4 py-3 font-medium">Annuel</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-[var(--border)]">
                  <td className="px-4 py-3 font-semibold text-[var(--primary-strong)]">{row.label}</td>
                  <td className="px-4 py-3">{formatCurrency(row.weekly)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.monthly)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.annual)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/75 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className={`mt-2 text-2xl font-semibold ${value >= 0 ? "text-[var(--success)]" : "text-[var(--danger)]"}`}>
        {formatCurrency(value)}
      </p>
    </div>
  );
}
