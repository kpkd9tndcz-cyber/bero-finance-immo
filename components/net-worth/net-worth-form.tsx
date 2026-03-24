"use client";

import {
  calculateConsolidatedNetWorthSummary,
  calculateInvestmentProjection,
  normalizeAmountToMonthly,
} from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import type {
  DebtLiability,
  InvestmentAsset,
  NetWorthData,
  ResidenceAsset,
  SettingsData,
} from "@/lib/types";
import { FrequencySelect } from "@/components/ui/frequency-select";
import { FormGrid } from "@/components/ui/form-grid";
import { NumberField } from "@/components/ui/number-field";
import { SectionCard } from "@/components/ui/section-card";
import { TextField } from "@/components/ui/text-field";

const placementTypes: Array<InvestmentAsset["type"]> = [
  "CELI",
  "REER",
  "REEE",
  "non_enregistre",
  "autre",
];

const debtTypes: Array<DebtLiability["type"]> = [
  "hypotheque",
  "pret",
  "marge_credit",
  "carte_credit",
  "autre",
];

function emptyPlacement(defaultRate: number): InvestmentAsset {
  return {
    id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nom: "Nouveau placement",
    type: "CELI",
    valeurActuelle: 0,
    contributionPeriodique: 0,
    frequenceContribution: "mensuel",
    tauxRendementAnnuelEstime: defaultRate,
  };
}

function emptyDebt(): DebtLiability {
  return {
    id: `debt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nom: "Nouveau passif",
    type: "autre",
    proprieteLieeId: "",
    soldeActuel: 0,
    taux: 0,
    paiement: 0,
    frequence: "mensuel",
    amortissement: 5,
  };
}

export function NetWorthForm({
  data,
  residences,
  settings,
  onChange,
}: {
  data: NetWorthData;
  residences: ResidenceAsset[];
  settings: SettingsData;
  onChange: (data: NetWorthData) => void;
}) {
  const summary = calculateConsolidatedNetWorthSummary(data, residences);

  const updateSimpleField = (field: "liquidites" | "vehicules" | "autresActifs", value: number) => {
    onChange({ ...data, [field]: Math.max(value, 0) });
  };

  const updatePlacement = (id: string, next: InvestmentAsset) => {
    onChange({
      ...data,
      placementsDetail: data.placementsDetail.map((placement) => (placement.id === id ? next : placement)),
    });
  };

  const addPlacement = () => {
    onChange({
      ...data,
      placementsDetail: [...data.placementsDetail, emptyPlacement(settings.tauxRendementPlacementsParDefaut)],
    });
  };

  const removePlacement = (id: string) => {
    onChange({
      ...data,
      placementsDetail: data.placementsDetail.filter((placement) => placement.id !== id),
    });
  };

  const updateDebt = (id: string, next: DebtLiability) => {
    onChange({
      ...data,
      passifsDetail: data.passifsDetail.map((debt) => (debt.id === id ? next : debt)),
    });
  };

  const addDebt = () => {
    onChange({
      ...data,
      passifsDetail: [...data.passifsDetail, emptyDebt()],
    });
  };

  const removeDebt = (id: string) => {
    onChange({
      ...data,
      passifsDetail: data.passifsDetail.filter((debt) => debt.id !== id),
    });
  };

  const residenceMortgageBalance = residences.reduce(
    (total, residence) =>
      total + residence.blocsHypothecaires.reduce((sum, block) => sum + block.soldeActuel, 0),
    0,
  );

  return (
    <div className="space-y-6">
      <SectionCard title="Actifs liquides et autres actifs" subtitle="Les residences et immeubles suivis sont lus depuis l'onglet Residences.">
        <FormGrid>
          <NumberField
            label="Liquidites"
            prefix="$"
            min={0}
            value={data.liquidites}
            onChange={(value) => updateSimpleField("liquidites", value)}
          />
          <NumberField
            label="Vehicules"
            prefix="$"
            min={0}
            value={data.vehicules}
            onChange={(value) => updateSimpleField("vehicules", value)}
          />
          <NumberField
            label="Autres actifs"
            prefix="$"
            min={0}
            value={data.autresActifs}
            onChange={(value) => updateSimpleField("autresActifs", value)}
          />
        </FormGrid>
      </SectionCard>

      <SectionCard title="Placements" subtitle="Chaque placement est integre a la valeur nette et aux projections.">
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addPlacement}
              className="rounded-2xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--primary-strong)]"
            >
              Ajouter un placement
            </button>
          </div>

          {data.placementsDetail.map((placement) => {
            const preview = calculateInvestmentProjection(placement, settings, 10);

            return (
              <DynamicCard
                key={placement.id}
                title={placement.nom}
                subtitle={`Valeur 10 ans projetee : ${formatCurrency(preview.valeurProjetee)}`}
                onRemove={() => removePlacement(placement.id)}
              >
                <FormGrid>
                  <TextField
                    label="Nom"
                    value={placement.nom}
                    onChange={(nom) => updatePlacement(placement.id, { ...placement, nom })}
                  />
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-[var(--primary-strong)]">Type</span>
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
                    onChange={(value) =>
                      updatePlacement(placement.id, { ...placement, valeurActuelle: Math.max(value, 0) })
                    }
                  />
                  <NumberField
                    label="Contribution periodique"
                    value={placement.contributionPeriodique}
                    prefix="$"
                    min={0}
                    step={0.01}
                    onChange={(value) =>
                      updatePlacement(placement.id, {
                        ...placement,
                        contributionPeriodique: Math.max(value, 0),
                      })
                    }
                  />
                  <FrequencySelect
                    label="Frequence contribution"
                    value={placement.frequenceContribution}
                    onChange={(frequenceContribution) =>
                      updatePlacement(placement.id, { ...placement, frequenceContribution })
                    }
                  />
                  <NumberField
                    label="Taux de rendement annuel estime"
                    value={placement.tauxRendementAnnuelEstime}
                    suffix="%"
                    min={0}
                    step={0.01}
                    onChange={(value) =>
                      updatePlacement(placement.id, {
                        ...placement,
                        tauxRendementAnnuelEstime: Math.max(value, 0),
                      })
                    }
                  />
                </FormGrid>
              </DynamicCard>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="Passifs" subtitle="Les blocs hypothecaires des residences sont deja comptes automatiquement dans le total.">
        <div className="mb-4 rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-4">
          <p className="text-sm text-[var(--muted)]">Hypotheques liees aux residences / immeubles suivis</p>
          <p className="mt-2 text-xl font-semibold text-[var(--primary-strong)]">{formatCurrency(residenceMortgageBalance)}</p>
        </div>

        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addDebt}
              className="rounded-2xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--primary-strong)]"
            >
              Ajouter un passif
            </button>
          </div>

          {data.passifsDetail.map((debt) => (
            <DynamicCard
              key={debt.id}
              title={debt.nom}
              subtitle={`Paiement mensuel normalise : ${formatCurrency(
                normalizeAmountToMonthly(debt.paiement, debt.frequence),
              )}`}
              onRemove={() => removeDebt(debt.id)}
            >
              <FormGrid>
                <TextField label="Nom" value={debt.nom} onChange={(nom) => updateDebt(debt.id, { ...debt, nom })} />
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[var(--primary-strong)]">Type</span>
                  <select
                    value={debt.type}
                    onChange={(event) =>
                      updateDebt(debt.id, {
                        ...debt,
                        type: event.target.value as DebtLiability["type"],
                      })
                    }
                    className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 text-base font-medium text-[var(--foreground)] shadow-sm outline-none"
                  >
                    {debtTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[var(--primary-strong)]">Propriete liee (facultatif)</span>
                  <select
                    value={debt.proprieteLieeId ?? ""}
                    onChange={(event) => updateDebt(debt.id, { ...debt, proprieteLieeId: event.target.value })}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 text-base font-medium text-[var(--foreground)] shadow-sm outline-none"
                  >
                    <option value="">Aucune</option>
                    {residences.map((residence) => (
                      <option key={residence.id} value={residence.id}>
                        {residence.nom}
                      </option>
                    ))}
                  </select>
                </label>
                <NumberField
                  label="Solde actuel"
                  value={debt.soldeActuel}
                  prefix="$"
                  min={0}
                  step={0.01}
                  onChange={(value) => updateDebt(debt.id, { ...debt, soldeActuel: Math.max(value, 0) })}
                />
                <NumberField
                  label="Taux"
                  value={debt.taux}
                  suffix="%"
                  min={0}
                  step={0.01}
                  onChange={(value) => updateDebt(debt.id, { ...debt, taux: Math.max(value, 0) })}
                />
                <NumberField
                  label="Paiement"
                  value={debt.paiement}
                  prefix="$"
                  min={0}
                  step={0.01}
                  onChange={(value) => updateDebt(debt.id, { ...debt, paiement: Math.max(value, 0) })}
                />
                <FrequencySelect
                  label="Frequence paiement"
                  value={debt.frequence}
                  onChange={(frequence) => updateDebt(debt.id, { ...debt, frequence })}
                />
                <NumberField
                  label="Amortissement"
                  value={debt.amortissement}
                  suffix="ans"
                  min={0}
                  step={1}
                  decimals={false}
                  onChange={(value) => updateDebt(debt.id, { ...debt, amortissement: Math.max(value, 0) })}
                />
              </FormGrid>
            </DynamicCard>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Resultat" subtitle="La valeur nette combine residences, placements detailles, autres actifs et passifs.">
        <div className="grid gap-4 md:grid-cols-3">
          <Metric label="Actifs totaux" value={summary.totalActifs} />
          <Metric label="Passifs totaux" value={summary.totalPassifs} />
          <Metric label="Valeur nette" value={summary.valeurNette} strong />
        </div>
      </SectionCard>
    </div>
  );
}

function DynamicCard({
  title,
  subtitle,
  onRemove,
  children,
}: {
  title: string;
  subtitle: string;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[1.75rem] border border-[var(--border)] bg-white/55 p-4">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-[var(--primary-strong)]">{title}</h3>
          <p className="text-sm text-[var(--muted)]">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="rounded-2xl border border-[rgba(180,76,63,0.22)] bg-[rgba(180,76,63,0.08)] px-4 py-2 text-sm font-semibold text-[var(--danger)] transition hover:bg-[rgba(180,76,63,0.14)]"
        >
          Supprimer
        </button>
      </div>
      {children}
    </div>
  );
}

function Metric({ label, value, strong = false }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/75 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className={`mt-2 text-2xl font-semibold ${strong ? "text-[var(--primary)]" : ""}`}>
        {formatCurrency(value)}
      </p>
    </div>
  );
}
