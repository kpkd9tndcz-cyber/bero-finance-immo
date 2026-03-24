"use client";

import { calculateScenarioSummary } from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import type { NetWorthData, PropertyInput, ResidenceAsset, Scenario, SettingsData } from "@/lib/types";
import { FormGrid } from "@/components/ui/form-grid";
import { NumberField } from "@/components/ui/number-field";
import { SectionCard } from "@/components/ui/section-card";
import { TextField } from "@/components/ui/text-field";

export function ScenarioForm({
  scenario,
  baseAnnualCashflow,
  valeurNette,
  settings,
  properties,
  residences,
  onChange,
}: {
  scenario: Scenario;
  baseAnnualCashflow: number;
  valeurNette: NetWorthData;
  settings: SettingsData;
  properties: PropertyInput[];
  residences: ResidenceAsset[];
  onChange: (scenario: Scenario) => void;
}) {
  const summary = calculateScenarioSummary(
    scenario,
    baseAnnualCashflow,
    valeurNette,
    settings,
    properties,
    residences,
  );

  return (
    <div className="space-y-5 rounded-[2rem] border border-[var(--border)] bg-white/45 p-4 sm:p-5">
      <SectionCard title={scenario.nom || "Scenario"} subtitle="Ajustez vos hypotheses de projection.">
        <FormGrid>
          <TextField label="Nom" value={scenario.nom} onChange={(nom) => onChange({ ...scenario, nom })} />
          <NumberField
            label="Variation de revenus"
            value={scenario.variationRevenus}
            prefix="$"
            step={0.01}
            onChange={(value) => onChange({ ...scenario, variationRevenus: value })}
            helper="Utilisez une valeur negative en cas de baisse."
          />
          <NumberField
            label="Variation de depenses"
            value={scenario.variationDepenses}
            prefix="$"
            step={0.01}
            onChange={(value) => onChange({ ...scenario, variationDepenses: value })}
            helper="Valeur negative si vous reduisez vos charges."
          />
          <NumberField
            label="Variation d'actifs"
            value={scenario.variationActifs}
            prefix="$"
            step={0.01}
            onChange={(value) => onChange({ ...scenario, variationActifs: value })}
          />
          <NumberField
            label="Variation de dettes"
            value={scenario.variationDettes}
            prefix="$"
            step={0.01}
            onChange={(value) => onChange({ ...scenario, variationDettes: value })}
            helper="Valeur negative si vous remboursez des dettes."
          />
          <NumberField
            label="Investissement initial"
            value={scenario.investissementInitial}
            prefix="$"
            min={0}
            step={0.01}
            onChange={(value) => onChange({ ...scenario, investissementInitial: Math.max(value, 0) })}
          />
        </FormGrid>
      </SectionCard>

      <SectionCard title="Projection" subtitle="Lecture rapide de l'impact du scenario.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Metric label="Cashflow annuel" value={formatCurrency(summary.cashflowAnnuel)} />
          <Metric label="Valeur nette sur 5 ans" value={formatCurrency(summary.valeurNetteProjete5Ans)} />
          <Metric label="Valeur nette sur 10 ans" value={formatCurrency(summary.valeurNetteProjete10Ans)} />
          <Metric label="Verdict simplifie" value={summary.verdict} />
        </div>
      </SectionCard>

      <SectionCard
        title="Moteurs de croissance"
        subtitle="La projection separe cashflow, appreciation et remboursement des dettes."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Metric label="Cashflow cumule 5 ans" value={formatCurrency(summary.projection5Ans.cashflowCumule)} />
          <Metric
            label="Appreciation immobiliere 5 ans"
            value={formatCurrency(summary.projection5Ans.appreciationImmobiliere)}
          />
          <Metric
            label="Appreciation placements 5 ans"
            value={formatCurrency(summary.projection5Ans.appreciationPlacements)}
          />
          <Metric
            label="Remboursement des dettes 5 ans"
            value={formatCurrency(summary.projection5Ans.remboursementDettes)}
          />
          <Metric
            label="Capital rembourse immeubles 5 ans"
            value={formatCurrency(summary.projection5Ans.capitalRembourseImmeubles)}
          />
        </div>
      </SectionCard>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/75 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-xl font-semibold text-[var(--primary-strong)]">{value}</p>
    </div>
  );
}
