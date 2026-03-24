"use client";

import { ScenarioChart } from "@/components/charts/scenario-chart";
import { useAppDataContext } from "@/components/providers/app-data-provider";
import { ScenarioForm } from "@/components/scenarios/scenario-form";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import {
  calculateConsolidatedNetWorthSummary,
  calculatePortfolioCashflow,
  calculateScenarioSummary,
} from "@/lib/calculations";

export function ScenariosPage() {
  const { data, updateScenario, addScenario } = useAppDataContext();
  const baseCashflow = calculatePortfolioCashflow(data.budget, data.proprietes).cashflowConsolideAnnuel;
  const currentNetWorth = calculateConsolidatedNetWorthSummary(data.valeurNette, data.residences).valeurNette;
  const chartData = data.scenarios.map((scenario) => {
    const summary = calculateScenarioSummary(
      scenario,
      baseCashflow,
      data.valeurNette,
      data.parametres,
      data.proprietes,
      data.residences,
    );
    return {
      nom: scenario.nom,
      projection5Ans: summary.valeurNetteProjete5Ans - currentNetWorth,
      projection10Ans: summary.valeurNetteProjete10Ans - currentNetWorth,
    };
  });

  return (
    <div>
      <PageHeader
        eyebrow="Scenarios"
        title="Comparaison de plusieurs trajectoires"
        description="Testez des variantes de revenus, depenses, dettes et investissements pour orienter vos decisions."
        actions={
          <button
            type="button"
            onClick={addScenario}
            className="rounded-2xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[var(--primary-strong)]"
          >
            Ajouter un scenario
          </button>
        }
      />

      <SectionCard
        title="Comparatif visuel"
        subtitle="Chaque scenario affiche la valeur nette projetee sur 5 ans et 10 ans."
        className="mb-6"
      >
        <ScenarioChart data={chartData} />
      </SectionCard>

      <div className="space-y-6">
        {data.scenarios.map((scenario) => (
          <ScenarioForm
            key={scenario.id}
            scenario={scenario}
            baseAnnualCashflow={baseCashflow}
            valeurNette={data.valeurNette}
            settings={data.parametres}
            properties={data.proprietes}
            residences={data.residences}
            onChange={(nextScenario) => updateScenario(scenario.id, nextScenario)}
          />
        ))}
      </div>
    </div>
  );
}
