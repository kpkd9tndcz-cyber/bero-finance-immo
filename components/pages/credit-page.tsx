"use client";

import { useMemo } from "react";
import { useAppDataContext } from "@/components/providers/app-data-provider";
import { FrequencySelect } from "@/components/ui/frequency-select";
import { FormGrid } from "@/components/ui/form-grid";
import { NumberField } from "@/components/ui/number-field";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { TextField } from "@/components/ui/text-field";
import { ToggleField } from "@/components/ui/toggle-field";
import { calculateDebtRatios, getStressTestRate } from "@/lib/debt-ratios";
import { buildCreditPrefill } from "@/lib/calculations";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { CreditProfileData, DebtRatioProfile } from "@/lib/types";

const interpretationStyles = {
  excellent: "border-[rgba(24,121,78,0.2)] bg-[rgba(24,121,78,0.08)] text-[var(--success)]",
  good: "border-[rgba(14,92,74,0.18)] bg-[rgba(14,92,74,0.08)] text-[var(--primary)]",
  warning: "border-[rgba(176,122,63,0.2)] bg-[rgba(176,122,63,0.08)] text-[var(--secondary)]",
  high_risk: "border-[rgba(180,76,63,0.2)] bg-[rgba(180,76,63,0.08)] text-[var(--danger)]",
};

function emptyIncome(): NonNullable<CreditProfileData["incomes"]>[number] {
  return {
    id: `cred-inc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nom: "Nouveau revenu",
    montant: 0,
    frequence: "mensuel",
  };
}

function emptyHousingItem(
  type: NonNullable<CreditProfileData["housingItems"]>[number]["type"],
  label: string,
): NonNullable<CreditProfileData["housingItems"]>[number] {
  return {
    id: `cred-house-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nom: label,
    type,
    montant: 0,
    frequence: "mensuel",
    inclus: true,
  };
}

function emptyDebtItem(
  type: NonNullable<CreditProfileData["debtItems"]>[number]["type"],
  label: string,
): NonNullable<CreditProfileData["debtItems"]>[number] {
  return {
    id: `cred-debt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nom: label,
    type,
    montant: 0,
    frequence: "mensuel",
    inclus: true,
  };
}

export function CreditPage() {
  const { data, updateCredit } = useAppDataContext();
  const credit = data.credit;

  const result = useMemo(() => {
    try {
      return {
        data: calculateDebtRatios(credit),
        error: null,
      };
    } catch (error) {
      return {
        data: null,
        error: error instanceof Error ? error.message : "Erreur inconnue.",
      };
    }
  }, [credit]);

  const setProfile = (profile: DebtRatioProfile) => {
    updateCredit({
      ...credit,
      lenderProfile: profile,
    });
  };

  const updateIncome = (id: string, next: NonNullable<CreditProfileData["incomes"]>[number]) => {
    updateCredit({
      ...credit,
      incomes: (credit.incomes ?? []).map((item) => (item.id === id ? next : item)),
    });
  };

  const addIncome = () => {
    updateCredit({
      ...credit,
      incomes: [...(credit.incomes ?? []), emptyIncome()],
    });
  };

  const removeIncome = (id: string) => {
    updateCredit({
      ...credit,
      incomes: (credit.incomes ?? []).filter((item) => item.id !== id),
    });
  };

  const updateHousing = (
    id: string,
    next: NonNullable<CreditProfileData["housingItems"]>[number],
  ) => {
    updateCredit({
      ...credit,
      housingItems: (credit.housingItems ?? []).map((item) => (item.id === id ? next : item)),
    });
  };

  const addHousing = (
    type: NonNullable<CreditProfileData["housingItems"]>[number]["type"],
    label: string,
  ) => {
    updateCredit({
      ...credit,
      housingItems: [...(credit.housingItems ?? []), emptyHousingItem(type, label)],
    });
  };

  const removeHousing = (id: string) => {
    updateCredit({
      ...credit,
      housingItems: (credit.housingItems ?? []).filter((item) => item.id !== id),
    });
  };

  const updateDebt = (
    id: string,
    next: NonNullable<CreditProfileData["debtItems"]>[number],
  ) => {
    updateCredit({
      ...credit,
      debtItems: (credit.debtItems ?? []).map((item) => (item.id === id ? next : item)),
    });
  };

  const addDebt = (
    type: NonNullable<CreditProfileData["debtItems"]>[number]["type"],
    label: string,
  ) => {
    updateCredit({
      ...credit,
      debtItems: [...(credit.debtItems ?? []), emptyDebtItem(type, label)],
    });
  };

  const removeDebt = (id: string) => {
    updateCredit({
      ...credit,
      debtItems: (credit.debtItems ?? []).filter((item) => item.id !== id),
    });
  };

  const prefillFromApp = () => {
    updateCredit(buildCreditPrefill(data.budget, data.residences, data.valeurNette.passifsDetail, credit));
  };

  return (
    <div>
      <PageHeader
        eyebrow="Credit"
        title="Ratio d'endettement hypothecaire"
        description="Ajoutez plusieurs revenus et obligations de qualification pour calculer l'ABD / GDS et l'ATD / TDS."
        actions={
          <button
            type="button"
            onClick={prefillFromApp}
            className="rounded-2xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[var(--primary-strong)]"
          >
            Pre-remplir depuis l&apos;app
          </button>
        }
      />

      <SectionCard
        title="Profil de calcul"
        subtitle='Choisissez "default_canada", "desjardins_guideline" ou "custom".'
        className="mb-6"
      >
        <div className="flex flex-wrap gap-3">
          {[
            { id: "default_canada", label: "Canada standard" },
            { id: "desjardins_guideline", label: "Repere Desjardins" },
            { id: "custom", label: "Profil personnalise" },
          ].map((profile) => {
            const active = credit.lenderProfile === profile.id;
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => setProfile(profile.id as DebtRatioProfile)}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-[var(--primary)] text-white shadow-lg"
                    : "border border-[var(--border)] bg-white/70 text-[var(--primary-strong)]"
                }`}
              >
                {profile.label}
              </button>
            );
          })}
        </div>

        {credit.lenderProfile === "custom" ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <NumberField
              label="Seuil GDS / ABD maximal"
              value={credit.customThresholds.gdsMax ?? 39}
              suffix="%"
              step={0.01}
              min={0.01}
              onChange={(value) =>
                updateCredit({
                  ...credit,
                  customThresholds: {
                    ...credit.customThresholds,
                    gdsMax: value,
                  },
                })
              }
            />
            <NumberField
              label="Seuil TDS / ATD maximal"
              value={credit.customThresholds.tdsMax ?? 44}
              suffix="%"
              step={0.01}
              min={0.01}
              onChange={(value) =>
                updateCredit({
                  ...credit,
                  customThresholds: {
                    ...credit.customThresholds,
                    tdsMax: value,
                  },
                })
              }
            />
          </div>
        ) : null}
      </SectionCard>

      <SectionCard title="Revenus" subtitle="Ajoutez les revenus utilises pour la qualification." className="mb-6">
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={addIncome}
            className="rounded-2xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--primary-strong)]"
          >
            Ajouter un revenu
          </button>
        </div>
        <div className="space-y-4">
          {(credit.incomes ?? []).map((income) => (
            <InlineCard key={income.id} onRemove={() => removeIncome(income.id)}>
              <FormGrid>
                <TextField label="Nom" value={income.nom} onChange={(nom) => updateIncome(income.id, { ...income, nom })} />
                <NumberField
                  label="Montant"
                  value={income.montant}
                  prefix="$"
                  min={0}
                  step={0.01}
                  onChange={(montant) => updateIncome(income.id, { ...income, montant: Math.max(montant, 0) })}
                />
                <FrequencySelect
                  label="Frequence"
                  value={income.frequence}
                  onChange={(frequence) => updateIncome(income.id, { ...income, frequence })}
                />
              </FormGrid>
            </InlineCard>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Couts habitation" subtitle="Hypotheques, taxes municipales, taxes scolaires et chauffage." className="mb-6">
        <div className="mb-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => addHousing("hypotheque", "Hypotheque")} className="rounded-2xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white">Ajouter hypothèque</button>
          <button type="button" onClick={() => addHousing("taxes_municipales", "Taxes municipales")} className="rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--primary-strong)]">Ajouter taxes municipales</button>
          <button type="button" onClick={() => addHousing("taxes_scolaires", "Taxes scolaires")} className="rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--primary-strong)]">Ajouter taxes scolaires</button>
          <button type="button" onClick={() => addHousing("chauffage", "Chauffage")} className="rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--primary-strong)]">Ajouter chauffage</button>
        </div>
        <div className="space-y-4">
          {(credit.housingItems ?? []).map((item) => (
            <InlineCard key={item.id} onRemove={() => removeHousing(item.id)}>
              <div className="mb-4">
                <ToggleField
                  label="Inclure cette ligne dans le calcul du credit"
                  checked={item.inclus !== false}
                  onChange={(inclus) => updateHousing(item.id, { ...item, inclus })}
                />
              </div>
              <FormGrid>
                <TextField label="Nom" value={item.nom} onChange={(nom) => updateHousing(item.id, { ...item, nom })} />
                <NumberField
                  label="Montant"
                  value={item.montant}
                  prefix="$"
                  min={0}
                  step={0.01}
                  onChange={(montant) => updateHousing(item.id, { ...item, montant: Math.max(montant, 0) })}
                />
                <FrequencySelect
                  label="Frequence"
                  value={item.frequence}
                  onChange={(frequence) => updateHousing(item.id, { ...item, frequence })}
                />
              </FormGrid>
            </InlineCard>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Autres dettes" subtitle="Prets, pret auto, marge de credit, carte de credit, pension et autres obligations." className="mb-6">
        <div className="mb-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => addDebt("pret", "Pret")} className="rounded-2xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white">Ajouter prêt</button>
          <button type="button" onClick={() => addDebt("pret_auto", "Pret auto")} className="rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--primary-strong)]">Ajouter prêt auto</button>
          <button type="button" onClick={() => addDebt("marge_credit", "Marge de credit")} className="rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--primary-strong)]">Ajouter marge</button>
          <button type="button" onClick={() => addDebt("carte_credit", "Carte de credit")} className="rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--primary-strong)]">Ajouter carte</button>
        </div>
        <div className="space-y-4">
          {(credit.debtItems ?? []).map((item) => (
            <InlineCard key={item.id} onRemove={() => removeDebt(item.id)}>
              <div className="mb-4">
                <ToggleField
                  label="Inclure cette dette dans le calcul du credit"
                  checked={item.inclus !== false}
                  onChange={(inclus) => updateDebt(item.id, { ...item, inclus })}
                />
              </div>
              <FormGrid>
                <TextField label="Nom" value={item.nom} onChange={(nom) => updateDebt(item.id, { ...item, nom })} />
                <NumberField
                  label="Montant"
                  value={item.montant}
                  prefix="$"
                  min={0}
                  step={0.01}
                  onChange={(montant) => updateDebt(item.id, { ...item, montant: Math.max(montant, 0) })}
                />
                <FrequencySelect
                  label="Frequence"
                  value={item.frequence}
                  onChange={(frequence) => updateDebt(item.id, { ...item, frequence })}
                />
              </FormGrid>
            </InlineCard>
          ))}
        </div>
      </SectionCard>

      {result.error ? (
        <SectionCard title="Erreur de validation" subtitle="Les donnees doivent etre corrigees avant le calcul.">
          <div className="rounded-[1.5rem] border border-[rgba(180,76,63,0.2)] bg-[rgba(180,76,63,0.08)] p-4 text-sm text-[var(--danger)]">
            {result.error}
          </div>
        </SectionCard>
      ) : result.data ? (
        <div className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
            <SectionCard title="Resultat" subtitle="Vue resumee des ratios d'endettement.">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
                <Metric label="Revenu brut mensuel" value={formatCurrency(result.data.monthlyGrossIncome)} />
                <Metric label="Couts habitation mensuels" value={formatCurrency(result.data.housingCostsMonthly)} />
                <Metric label="Autres dettes mensuelles" value={formatCurrency(result.data.otherDebtsMonthly)} />
                <Metric label="ABD / GDS" value={formatPercent(result.data.gdsRatio)} />
                <Metric label="ATD / TDS" value={formatPercent(result.data.tdsRatio)} />
                <Metric label="Resultat" value={result.data.qualification.overallPass ? "Admissible" : "Non admissible"} />
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <Metric label="Seuil ABD / GDS utilise" value={formatPercent(result.data.thresholds.gdsMax)} />
                <Metric label="Seuil ATD / TDS utilise" value={formatPercent(result.data.thresholds.tdsMax)} />
              </div>
            </SectionCard>

            <SectionCard title="Interpretation" subtitle="Lecture rapide du niveau de confort du dossier.">
              <div className={`rounded-[1.5rem] border p-5 ${interpretationStyles[result.data.interpretation.level]}`}>
                <p className="text-sm font-semibold uppercase tracking-[0.18em]">
                  {result.data.interpretation.level.replace("_", " ")}
                </p>
                <p className="mt-3 text-base leading-7">{result.data.interpretation.summary}</p>
              </div>

              <div className="mt-5 grid gap-4">
                <Metric label="Stress test (si taux contrat = 4,75 %)" value={formatPercent(getStressTestRate(4.75))} />
                <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-4 text-sm leading-7 text-[var(--muted)]">
                  <p>ABD/GDS = proportion du revenu brut consacree aux frais d&apos;habitation.</p>
                  <p className="mt-2">ATD/TDS = proportion du revenu brut consacree aux frais d&apos;habitation + autres dettes.</p>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function InlineCard({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/60 p-4">
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={onRemove}
          className="rounded-2xl border border-[rgba(180,76,63,0.22)] bg-[rgba(180,76,63,0.08)] px-4 py-2 text-sm font-semibold text-[var(--danger)]"
        >
          Supprimer
        </button>
      </div>
      {children}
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
