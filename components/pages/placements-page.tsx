"use client";

import { useMemo } from "react";
import { useAppDataContext } from "@/components/providers/app-data-provider";
import { FrequencySelect } from "@/components/ui/frequency-select";
import { FormGrid } from "@/components/ui/form-grid";
import { NumberField } from "@/components/ui/number-field";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { TextField } from "@/components/ui/text-field";
import { calculateInvestmentProjection, normalizeAmountToMonthly } from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import type { InvestmentAsset } from "@/lib/types";

const placementTypes: Array<InvestmentAsset["type"]> = [
  "CELI",
  "REER",
  "REEE",
  "non_enregistre",
  "autre",
];

function emptyPlacement(defaultRate: number): InvestmentAsset {
  return {
    id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nom: "Nouveau placement",
    type: "CELI",
    valeurActuelle: 0,
    contributionPeriodique: 0,
    frequenceContribution: "mensuel",
    tauxRendementAnnuelEstime: defaultRate,
  };
}

export function PlacementsPage() {
  const { data, updateValeurNette } = useAppDataContext();
  const placements = data.valeurNette.placementsDetail;
  const settings = data.parametres;

  const projectionSummary = useMemo(() => {
    return placements.map((placement) => calculateInvestmentProjection(placement, settings, 10));
  }, [placements, settings]);

  const totalCurrent = placements.reduce((total, placement) => total + placement.valeurActuelle, 0);
  const totalProjected = projectionSummary.reduce((total, placement) => total + placement.valeurProjetee, 0);
  const summaryByType = placementTypes
    .map((type) => {
      const items = placements.filter((placement) => placement.type === type);
      const projected = projectionSummary.filter((placement) => placement.type === type);

      return {
        type,
        count: items.length,
        current: items.reduce((total, item) => total + item.valeurActuelle, 0),
        projected: projected.reduce((total, item) => total + item.valeurProjetee, 0),
      };
    })
    .filter((row) => row.count > 0);

  const updatePlacement = (id: string, next: InvestmentAsset) => {
    updateValeurNette({
      ...data.valeurNette,
      placementsDetail: placements.map((placement) => (placement.id === id ? next : placement)),
    });
  };

  const addPlacement = () => {
    updateValeurNette({
      ...data.valeurNette,
      placementsDetail: [...placements, emptyPlacement(settings.tauxRendementPlacementsParDefaut)],
    });
  };

  const removePlacement = (id: string) => {
    updateValeurNette({
      ...data.valeurNette,
      placementsDetail: placements.filter((placement) => placement.id !== id),
    });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Placements"
        title="Placements detailles"
        description="Ajoutez plusieurs placements, choisissez leur type et projetez leur croissance future."
        actions={
          <button
            type="button"
            onClick={addPlacement}
            className="rounded-2xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[var(--primary-strong)]"
          >
            Ajouter un placement
          </button>
        }
      />

      <SectionCard title="Synthese" subtitle="Lecture rapide des placements consolides." className="mb-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Metric label="Valeur actuelle totale" value={totalCurrent} />
          <Metric label="Projection totale 10 ans" value={totalProjected} />
          <Metric label="Contribution mensuelle normalisee" value={placements.reduce((total, placement) => total + normalizeAmountToMonthly(placement.contributionPeriodique, placement.frequenceContribution), 0)} />
          <Metric label="Nombre de placements" valueText={`${placements.length}`} />
        </div>
      </SectionCard>

      <SectionCard title="Resume par type" subtitle="Repartition actuelle et projection 10 ans par famille de placement." className="mb-6">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="text-[var(--muted)]">
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Valeur actuelle</th>
                <th className="px-4 py-3 font-medium">Projection 10 ans</th>
              </tr>
            </thead>
            <tbody>
              {summaryByType.map((row) => (
                <tr key={row.type} className="border-t border-[var(--border)]">
                  <td className="px-4 py-3 font-semibold text-[var(--primary-strong)]">{row.type}</td>
                  <td className="px-4 py-3">{row.count}</td>
                  <td className="px-4 py-3">{formatCurrency(row.current)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.projected)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <div className="space-y-6">
        {placements.map((placement) => {
          const projection = calculateInvestmentProjection(placement, settings, 10);

          return (
            <div key={placement.id} className="rounded-[2rem] border border-[var(--border)] bg-white/45 p-4 sm:p-5">
              <div className="mb-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => removePlacement(placement.id)}
                  className="rounded-2xl border border-[rgba(180,76,63,0.22)] bg-[rgba(180,76,63,0.08)] px-4 py-2 text-sm font-semibold text-[var(--danger)] transition hover:bg-[rgba(180,76,63,0.14)]"
                >
                  Supprimer
                </button>
              </div>

              <SectionCard
                title={placement.nom || "Placement"}
                subtitle={`Projection 10 ans : ${formatCurrency(projection.valeurProjetee)}`}
              >
                <FormGrid>
                  <TextField
                    label="Nom"
                    value={placement.nom}
                    onChange={(nom) => updatePlacement(placement.id, { ...placement, nom })}
                  />
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-[var(--primary-strong)]">Type de placement</span>
                    <select
                      value={placement.type}
                      onChange={(event) =>
                        updatePlacement(placement.id, {
                          ...placement,
                          type: event.target.value as InvestmentAsset["type"],
                        })
                      }
                      className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 text-base font-medium text-[var(--foreground)] shadow-sm outline-none"
                    >
                      {placementTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </label>
                  <NumberField
                    label="Valeur actuelle"
                    value={placement.valeurActuelle}
                    prefix="$"
                    min={0}
                    step={0.01}
                    onChange={(value) => updatePlacement(placement.id, { ...placement, valeurActuelle: Math.max(value, 0) })}
                  />
                  <NumberField
                    label="Contribution periodique"
                    value={placement.contributionPeriodique}
                    prefix="$"
                    min={0}
                    step={0.01}
                    onChange={(value) => updatePlacement(placement.id, { ...placement, contributionPeriodique: Math.max(value, 0) })}
                  />
                  <FrequencySelect
                    label="Frequence contribution"
                    value={placement.frequenceContribution}
                    onChange={(frequenceContribution) => updatePlacement(placement.id, { ...placement, frequenceContribution })}
                  />
                  <NumberField
                    label="Taux de rendement annuel"
                    value={placement.tauxRendementAnnuelEstime}
                    suffix="%"
                    min={0}
                    step={0.01}
                    onChange={(value) => updatePlacement(placement.id, { ...placement, tauxRendementAnnuelEstime: Math.max(value, 0) })}
                  />
                </FormGrid>
              </SectionCard>

              <SectionCard title="Projection 10 ans" subtitle="Valeur future et effort d'epargne.">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <Metric label="Valeur future" value={projection.valeurProjetee} />
                  <Metric label="Contributions cumulees" value={projection.contributionsCumulees} />
                  <Metric label="Subventions cumulees" value={projection.subventionsCumulees} />
                  <Metric label="Gain net estime" value={projection.appreciation} />
                </div>
              </SectionCard>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Metric({ label, value, valueText }: { label: string; value?: number; valueText?: string }) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/75 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-xl font-semibold text-[var(--primary-strong)]">
        {typeof value === "number" ? formatCurrency(value) : valueText}
      </p>
    </div>
  );
}
