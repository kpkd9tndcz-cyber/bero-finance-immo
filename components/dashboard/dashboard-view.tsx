"use client";

import { useAppDataContext } from "@/components/providers/app-data-provider";
import { AlertList } from "@/components/dashboard/alert-list";
import { PropertyList } from "@/components/dashboard/property-list";
import { FinanceChart } from "@/components/charts/finance-chart";
import { KpiCard } from "@/components/ui/kpi-card";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { formatCurrency } from "@/lib/format";
import {
  buildAlerts,
  buildProjectionRows,
  buildDashboardTrend,
  calculateConsolidatedNetWorthSummary,
  calculatePortfolioCashflow,
  calculateProjectionBreakdown,
} from "@/lib/calculations";

export function DashboardView() {
  const { data } = useAppDataContext();
  const netWorthSummary = calculateConsolidatedNetWorthSummary(data.valeurNette, data.residences);
  const portfolioCashflow = calculatePortfolioCashflow(data.budget, data.proprietes);
  const trend = buildDashboardTrend(
    data.valeurNette,
    data.parametres,
    portfolioCashflow.cashflowConsolideAnnuel,
    data.proprietes,
    data.residences,
  );
  const projectionRows = buildProjectionRows(
    data.valeurNette,
    data.parametres,
    portfolioCashflow.cashflowConsolideAnnuel,
    data.proprietes,
    data.residences,
  );
  const projection5Ans = calculateProjectionBreakdown(
    data.valeurNette,
    data.parametres,
    portfolioCashflow.cashflowConsolideAnnuel,
    data.proprietes,
    data.residences,
    5,
  );
  const projection10Ans = calculateProjectionBreakdown(
    data.valeurNette,
    data.parametres,
    portfolioCashflow.cashflowConsolideAnnuel,
    data.proprietes,
    data.residences,
    10,
  );
  const alerts = buildAlerts(
    portfolioCashflow.cashflowConsolideAnnuel,
    netWorthSummary.valeurNette,
    netWorthSummary.totalPassifs,
    netWorthSummary.totalActifs,
    data.proprietes,
  );
  const maison10Ans = projection10Ans.residencesProjetees.find((item) => item.categorie === "maison");
  const chalet10Ans = projection10Ans.residencesProjetees.find((item) => item.categorie === "chalet");
  const immeubles10Ans = projection10Ans.residencesProjetees.filter((item) => item.categorie === "immeuble");
  const plusValueImmeubles10Ans = immeubles10Ans.reduce((total, item) => total + item.appreciation, 0);
  const capitalRembourseImmeubles10Ans = immeubles10Ans.reduce(
    (total, item) => total + item.capitalRembourse,
    0,
  );

  return (
    <div>
      <PageHeader
        eyebrow="Vue d'ensemble"
        title="Dashboard financier et immobilier"
        description="Lecture rapide du cashflow personnel, du cashflow immobilier et de la progression patrimoniale projetee sans doublonner les dettes exclues du budget."
      />

      <div className="grid grid-auto-fit gap-4">
        <KpiCard label="Valeur nette" value={netWorthSummary.valeurNette} />
        <KpiCard label="Actifs totaux" value={netWorthSummary.totalActifs} />
        <KpiCard label="Passifs totaux" value={netWorthSummary.totalPassifs} />
        <KpiCard
          label="Cashflow personnel mensuel"
          value={portfolioCashflow.cashflowPersonnelMensuel}
          tone={portfolioCashflow.cashflowPersonnelMensuel >= 0 ? "positive" : "negative"}
        />
        <KpiCard
          label="Cashflow immobilier mensuel"
          value={portfolioCashflow.cashflowImmobilierMensuel}
          tone={portfolioCashflow.cashflowImmobilierMensuel >= 0 ? "positive" : "negative"}
        />
        <KpiCard
          label="Cashflow consolide mensuel"
          value={portfolioCashflow.cashflowConsolideMensuel}
          tone={portfolioCashflow.cashflowConsolideMensuel >= 0 ? "positive" : "negative"}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <SectionCard
          title="Evolution projetee"
          subtitle="Projection nette incluant cashflow, appreciation immobiliere et appreciation des placements."
        >
          <FinanceChart data={trend} />
        </SectionCard>

        <SectionCard
          title="Alertes intelligentes"
          subtitle="Points de vigilance et signaux positifs detectes automatiquement."
        >
          <AlertList alerts={alerts} />
        </SectionCard>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <SectionCard
          title="Projection 5 ans"
          subtitle="La valeur nette future separe les moteurs de croissance."
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Metric label="Cashflow cumule" value={projection5Ans.cashflowCumule} />
            <Metric label="Appreciation immobiliere" value={projection5Ans.appreciationImmobiliere} />
            <Metric label="Appreciation placements" value={projection5Ans.appreciationPlacements} />
            <Metric label="Capital rembourse immeubles" value={projection5Ans.capitalRembourseImmeubles} />
            <Metric label="Remboursement des dettes" value={projection5Ans.remboursementDettes} />
            <Metric label="Passifs projetes" value={projection5Ans.passifsProjetes} />
            <Metric label="Valeur nette projetee" value={projection5Ans.valeurNetteProjetee} strong />
          </div>
        </SectionCard>

        <SectionCard
          title="Proprietes suivies"
          subtitle="Vue rapide de la rentabilite des immeubles en portefeuille."
        >
          <PropertyList properties={data.proprietes} />
        </SectionCard>
      </div>

      <div className="mt-6 space-y-6">
        <SectionCard
          title="Tableau de projections"
          subtitle="Lecture normalisee des placements, soldes hypothecaires et valeur nette a 2, 5 et 10 ans."
        >
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="text-[var(--muted)]">
                  <th className="px-4 py-3 font-medium">Horizon</th>
                  <th className="px-4 py-3 font-medium">Placements projetes</th>
                  <th className="px-4 py-3 font-medium">Soldes hypothecaires projetes</th>
                  <th className="px-4 py-3 font-medium">Valeur nette projetee</th>
                </tr>
              </thead>
              <tbody>
                {projectionRows.map((row) => (
                  <tr key={row.horizonAns} className="border-t border-[var(--border)]">
                    <td className="px-4 py-3 font-semibold text-[var(--primary-strong)]">{row.horizonAns} ans</td>
                    <td className="px-4 py-3">{formatCurrency(row.placementsProjetes)}</td>
                    <td className="px-4 py-3">{formatCurrency(row.soldesHypothecairesProjetes)}</td>
                    <td className="px-4 py-3 font-semibold text-[var(--primary)]">
                      {formatCurrency(row.valeurNetteProjetee)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          title="Projection 10 ans"
          subtitle="Le taux d'appreciation immobiliere s'applique a la maison, au chalet et aux immeubles."
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Metric label="Cashflow cumule" value={projection10Ans.cashflowCumule} />
            <Metric label="Appreciation immobiliere" value={projection10Ans.appreciationImmobiliere} />
            <Metric label="Appreciation placements" value={projection10Ans.appreciationPlacements} />
            <Metric label="Capital rembourse immeubles" value={projection10Ans.capitalRembourseImmeubles} />
            <Metric label="Remboursement des dettes" value={projection10Ans.remboursementDettes} />
            <Metric label="Passifs projetes" value={projection10Ans.passifsProjetes} />
            <Metric label="Actifs projetes" value={projection10Ans.actifsProjetes} />
            <Metric label="Valeur nette projetee" value={projection10Ans.valeurNetteProjetee} strong />
          </div>
        </SectionCard>

        {data.residences.length > 0 ? (
          <SectionCard
            title="Detail des residences suivies"
            subtitle="Vue 10 ans de la plus-value et du capital rembourse par bien."
          >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Metric label="Plus-value maison" value={maison10Ans?.appreciation ?? 0} />
              <Metric label="Capital rembourse maison" value={maison10Ans?.capitalRembourse ?? 0} />
              <Metric label="Plus-value chalet" value={chalet10Ans?.appreciation ?? 0} />
              <Metric label="Capital rembourse chalet" value={chalet10Ans?.capitalRembourse ?? 0} />
              <Metric label="Plus-value immeubles suivis" value={plusValueImmeubles10Ans} />
              <Metric label="Capital rembourse immeubles suivis" value={capitalRembourseImmeubles10Ans} />
            </div>
          </SectionCard>
        ) : null}
      </div>
    </div>
  );
}

function Metric({ label, value, strong = false }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/75 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className={`mt-2 text-xl font-semibold ${strong ? "text-[var(--primary)]" : "text-[var(--primary-strong)]"}`}>
        {formatCurrency(value)}
      </p>
    </div>
  );
}
