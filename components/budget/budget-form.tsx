"use client";

import { calculateBudgetSummary, normalizeAmountToMonthly } from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import type { BudgetData, Frequency, PersonalPropertyBudget, RecurringExpense, RecurringIncome } from "@/lib/types";
import { FrequencySelect } from "@/components/ui/frequency-select";
import { FormGrid } from "@/components/ui/form-grid";
import { NumberField } from "@/components/ui/number-field";
import { SectionCard } from "@/components/ui/section-card";
import { TextField } from "@/components/ui/text-field";

function emptyIncome(): RecurringIncome {
  return {
    id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nom: "Nouveau revenu",
    montant: 0,
    frequence: "mensuel",
  };
}

function emptyExpense(name = "Nouvelle charge"): RecurringExpense {
  return {
    id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nom: name,
    montant: 0,
    frequence: "mensuel",
    note: "",
  };
}

function emptyPeriodic() {
  return {
    montant: 0,
    frequence: "mensuel" as Frequency,
  };
}

function emptyPersonalProperty(): PersonalPropertyBudget {
  return {
    id: `pp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nom: "Nouvelle propriete personnelle",
    hypothequePersonnelle: emptyPeriodic(),
    taxesMunicipales: emptyPeriodic(),
    hydro: emptyPeriodic(),
    taxesScolaires: emptyPeriodic(),
    assuranceHabitation: emptyPeriodic(),
  };
}

export function BudgetForm({
  budget,
  onChange,
}: {
  budget: BudgetData;
  onChange: (budget: BudgetData) => void;
}) {
  const summary = calculateBudgetSummary(budget);

  const updateIncome = (id: string, next: RecurringIncome) => {
    onChange({
      ...budget,
      revenus: budget.revenus.map((income) => (income.id === id ? next : income)),
    });
  };

  const addIncome = () => {
    onChange({
      ...budget,
      revenus: [...budget.revenus, emptyIncome()],
    });
  };

  const removeIncome = (id: string) => {
    onChange({
      ...budget,
      revenus: budget.revenus.filter((income) => income.id !== id),
    });
  };

  const updateExpense = (id: string, next: RecurringExpense) => {
    onChange({
      ...budget,
      chargesPersonnelles: budget.chargesPersonnelles.map((expense) =>
        expense.id === id ? next : expense,
      ),
    });
  };

  const addExpense = () => {
    onChange({
      ...budget,
      chargesPersonnelles: [...budget.chargesPersonnelles, emptyExpense()],
    });
  };

  const removeExpense = (id: string) => {
    onChange({
      ...budget,
      chargesPersonnelles: budget.chargesPersonnelles.filter((expense) => expense.id !== id),
    });
  };

  const updatePersonalProperty = (id: string, next: PersonalPropertyBudget) => {
    onChange({
      ...budget,
      proprietesPersonnelles: budget.proprietesPersonnelles.map((property) =>
        property.id === id ? next : property,
      ),
    });
  };

  const addPersonalProperty = () => {
    onChange({
      ...budget,
      proprietesPersonnelles: [...budget.proprietesPersonnelles, emptyPersonalProperty()],
    });
  };

  const removePersonalProperty = (id: string) => {
    onChange({
      ...budget,
      proprietesPersonnelles: budget.proprietesPersonnelles.filter((property) => property.id !== id),
    });
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Revenus"
        subtitle="Ajoutez autant de revenus que necessaire. Les montants sont normalises mensuellement."
      >
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addIncome}
              className="rounded-2xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--primary-strong)]"
            >
              Ajouter un revenu
            </button>
          </div>

          {budget.revenus.map((income) => (
            <DynamicCard
              key={income.id}
              title={income.nom}
              normalizedMonthly={normalizeAmountToMonthly(income.montant, income.frequence)}
              onRemove={() => removeIncome(income.id)}
            >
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
            </DynamicCard>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Proprietes personnelles"
        subtitle="Chaque propriete personnelle regroupe l'hypotheque et les frais d'habitation."
      >
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addPersonalProperty}
              className="rounded-2xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--primary-strong)]"
            >
              Ajouter une propriete personnelle
            </button>
          </div>

          {budget.proprietesPersonnelles.map((property) => (
            <DynamicCard
              key={property.id}
              title={property.nom}
              normalizedMonthly={sumPropertyMonthly(property)}
              onRemove={() => removePersonalProperty(property.id)}
            >
              <FormGrid>
                <TextField
                  label="Nom / description"
                  value={property.nom}
                  onChange={(nom) => updatePersonalProperty(property.id, { ...property, nom })}
                />
                <PeriodicField
                  label="Hypotheque personnelle"
                  value={property.hypothequePersonnelle}
                  onChange={(hypothequePersonnelle) =>
                    updatePersonalProperty(property.id, { ...property, hypothequePersonnelle })
                  }
                />
                <PeriodicField
                  label="Taxes municipales"
                  value={property.taxesMunicipales}
                  onChange={(taxesMunicipales) =>
                    updatePersonalProperty(property.id, { ...property, taxesMunicipales })
                  }
                />
                <PeriodicField
                  label="Hydro"
                  value={property.hydro}
                  onChange={(hydro) => updatePersonalProperty(property.id, { ...property, hydro })}
                />
                <PeriodicField
                  label="Taxes scolaires"
                  value={property.taxesScolaires}
                  onChange={(taxesScolaires) =>
                    updatePersonalProperty(property.id, { ...property, taxesScolaires })
                  }
                />
                <PeriodicField
                  label="Assurance habitation"
                  value={property.assuranceHabitation}
                  onChange={(assuranceHabitation) =>
                    updatePersonalProperty(property.id, { ...property, assuranceHabitation })
                  }
                />
              </FormGrid>
            </DynamicCard>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Charges personnelles"
        subtitle="Pret auto, assurance auto, internet, cellulaire, marge, carte de credit, placement et autres charges."
      >
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addExpense}
              className="rounded-2xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--primary-strong)]"
            >
              Ajouter une charge
            </button>
          </div>

          {budget.chargesPersonnelles.map((expense) => (
            <DynamicCard
              key={expense.id}
              title={expense.nom}
              normalizedMonthly={normalizeAmountToMonthly(expense.montant, expense.frequence)}
              onRemove={() => removeExpense(expense.id)}
            >
              <FormGrid>
                <TextField label="Nom" value={expense.nom} onChange={(nom) => updateExpense(expense.id, { ...expense, nom })} />
                <NumberField
                  label="Montant"
                  value={expense.montant}
                  prefix="$"
                  min={0}
                  step={0.01}
                  onChange={(montant) => updateExpense(expense.id, { ...expense, montant: Math.max(montant, 0) })}
                />
                <FrequencySelect
                  label="Frequence"
                  value={expense.frequence}
                  onChange={(frequence) => updateExpense(expense.id, { ...expense, frequence })}
                />
                <TextField
                  label="Note facultative"
                  value={expense.note ?? ""}
                  onChange={(note) => updateExpense(expense.id, { ...expense, note })}
                />
              </FormGrid>
            </DynamicCard>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Synthese budgetaire" subtitle="Tous les montants ci-dessous sont normalises mensuellement.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          <Result label="Total revenus mensuels" value={summary.revenusMensuels} />
          <Result label="Total depenses mensuelles" value={summary.depensesMensuelles} />
          <Result label="Revenus annuels" value={summary.revenusMensuels * 12} />
          <Result label="Depenses annuelles" value={summary.depensesMensuelles * 12} />
          <Result label="Solde net mensuel" value={summary.surplusMensuel} />
          <Result label="Solde net annuel" value={summary.surplusAnnuel} />
        </div>
      </SectionCard>
    </div>
  );
}

function sumPropertyMonthly(property: PersonalPropertyBudget) {
  return [
    property.hypothequePersonnelle,
    property.taxesMunicipales,
    property.hydro,
    property.taxesScolaires,
    property.assuranceHabitation,
  ].reduce(
    (total, item) => total + normalizeAmountToMonthly(item.montant, item.frequence),
    0,
  );
}

function PeriodicField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: { montant: number; frequence: Frequency };
  onChange: (value: { montant: number; frequence: Frequency }) => void;
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-white/50 p-4">
      <p className="text-sm font-medium text-[var(--primary-strong)]">{label}</p>
      <NumberField
        label="Montant"
        value={value.montant}
        prefix="$"
        min={0}
        step={0.01}
        onChange={(montant) => onChange({ ...value, montant: Math.max(montant, 0) })}
      />
      <FrequencySelect
        label="Frequence"
        value={value.frequence}
        onChange={(frequence) => onChange({ ...value, frequence })}
      />
    </div>
  );
}

function DynamicCard({
  title,
  normalizedMonthly,
  onRemove,
  children,
}: {
  title: string;
  normalizedMonthly: number;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[1.75rem] border border-[var(--border)] bg-white/55 p-4">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-[var(--primary-strong)]">{title}</h3>
          <p className="text-sm text-[var(--muted)]">
            Equivalent mensuel normalise : {formatCurrency(normalizedMonthly)}
          </p>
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

function Result({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/75 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p
        className={`mt-2 text-2xl font-semibold ${
          value >= 0 ? "text-[var(--success)]" : "text-[var(--danger)]"
        }`}
      >
        {formatCurrency(value)}
      </p>
    </div>
  );
}
