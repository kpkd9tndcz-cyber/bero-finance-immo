"use client";

import {
  calculateResidenceProjection,
  getResidenceMortgageBlocks,
  normalizeAmountToMonthly,
} from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import type { Frequency, MortgageBlock, ResidenceAsset } from "@/lib/types";
import { FrequencySelect } from "@/components/ui/frequency-select";
import { FormGrid } from "@/components/ui/form-grid";
import { NumberField } from "@/components/ui/number-field";
import { SectionCard } from "@/components/ui/section-card";
import { TextField } from "@/components/ui/text-field";

const categoryLabels: Record<ResidenceAsset["categorie"], string> = {
  maison: "Maison",
  chalet: "Chalet",
  immeuble: "Immeuble",
};

function emptyMortgageBlock(): MortgageBlock {
  return {
    id: `block-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nom: "Nouveau bloc",
    soldeActuel: 0,
    tauxInteret: 0,
    paiement: 0,
    frequence: "mensuel",
    amortissement: 25,
  };
}

export function ResidenceForm({
  residence,
  onChange,
  onRemove,
}: {
  residence: ResidenceAsset;
  onChange: (residence: ResidenceAsset) => void;
  onRemove: () => void;
}) {
  const mortgageBlocks = getResidenceMortgageBlocks(residence);
  const projection2Ans = calculateResidenceProjection(residence, 2);
  const projection5Ans = calculateResidenceProjection(residence, 5);
  const projection10Ans = calculateResidenceProjection(residence, 10);

  const updateBlock = (id: string, next: MortgageBlock) => {
    onChange({
      ...residence,
      blocsHypothecaires: mortgageBlocks.map((block) => (block.id === id ? next : block)),
      soldeHypothecaireActuel: mortgageBlocks
        .map((block) => (block.id === id ? next : block))
        .reduce((total, block) => total + block.soldeActuel, 0),
    });
  };

  const addBlock = () => {
    const nextBlocks = [...mortgageBlocks, emptyMortgageBlock()];
    onChange({
      ...residence,
      blocsHypothecaires: nextBlocks,
      soldeHypothecaireActuel: nextBlocks.reduce((total, block) => total + block.soldeActuel, 0),
    });
  };

  const removeBlock = (id: string) => {
    const nextBlocks = mortgageBlocks.filter((block) => block.id !== id);
    onChange({
      ...residence,
      blocsHypothecaires: nextBlocks,
      soldeHypothecaireActuel: nextBlocks.reduce((total, block) => total + block.soldeActuel, 0),
    });
  };

  return (
    <div className="space-y-5 rounded-[2rem] border border-[var(--border)] bg-white/45 p-4 sm:p-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onRemove}
          className="rounded-2xl border border-[rgba(180,76,63,0.22)] bg-[rgba(180,76,63,0.08)] px-4 py-2 text-sm font-semibold text-[var(--danger)] transition hover:bg-[rgba(180,76,63,0.14)]"
        >
          Enlever ce bien
        </button>
      </div>

      <SectionCard
        title={residence.nom || "Nouveau bien"}
        subtitle="Valeur actuelle, appreciation et blocs hypothecaires reutilises dans la valeur nette et les projections."
      >
        <FormGrid>
          <TextField
            label="Nom du bien"
            value={residence.nom}
            onChange={(nom) => onChange({ ...residence, nom })}
          />

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[var(--primary-strong)]">Categorie</span>
            <select
              value={residence.categorie}
              onChange={(event) =>
                onChange({
                  ...residence,
                  categorie: event.target.value as ResidenceAsset["categorie"],
                })
              }
              className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 text-base font-medium text-[var(--foreground)] shadow-sm outline-none"
            >
              {Object.entries(categoryLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <NumberField
            label="Valeur actuelle"
            value={residence.valeurActuelle}
            min={0}
            prefix="$"
            step={0.01}
            onChange={(value) => onChange({ ...residence, valeurActuelle: Math.max(value, 0) })}
          />

          <NumberField
            label="Taux d'appreciation"
            value={residence.tauxAppreciation}
            min={0}
            suffix="%"
            step={0.01}
            onChange={(value) => onChange({ ...residence, tauxAppreciation: Math.max(value, 0) })}
          />
        </FormGrid>
      </SectionCard>

      <SectionCard
        title="Blocs hypothecaires"
        subtitle="Chaque bloc peut avoir son propre solde, taux, paiement, frequence et amortissement."
      >
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addBlock}
              className="rounded-2xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--primary-strong)]"
            >
              Ajouter un bloc
            </button>
          </div>

          {mortgageBlocks.map((block) => (
            <div key={block.id} className="rounded-[1.75rem] border border-[var(--border)] bg-white/55 p-4">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-[var(--primary-strong)]">{block.nom}</h3>
                  <p className="text-sm text-[var(--muted)]">
                    Paiement mensuel normalise : {formatCurrency(normalizeAmountToMonthly(block.paiement, block.frequence))}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeBlock(block.id)}
                  className="rounded-2xl border border-[rgba(180,76,63,0.22)] bg-[rgba(180,76,63,0.08)] px-4 py-2 text-sm font-semibold text-[var(--danger)] transition hover:bg-[rgba(180,76,63,0.14)]"
                >
                  Supprimer
                </button>
              </div>

              <FormGrid>
                <TextField
                  label="Nom du bloc"
                  value={block.nom}
                  onChange={(nom) => updateBlock(block.id, { ...block, nom })}
                />
                <NumberField
                  label="Solde actuel"
                  value={block.soldeActuel}
                  prefix="$"
                  min={0}
                  step={0.01}
                  onChange={(soldeActuel) => updateBlock(block.id, { ...block, soldeActuel: Math.max(soldeActuel, 0) })}
                />
                <NumberField
                  label="Taux d'interet"
                  value={block.tauxInteret}
                  suffix="%"
                  min={0}
                  step={0.01}
                  onChange={(tauxInteret) => updateBlock(block.id, { ...block, tauxInteret: Math.max(tauxInteret, 0) })}
                />
                <NumberField
                  label="Paiement"
                  value={block.paiement}
                  prefix="$"
                  min={0}
                  step={0.01}
                  onChange={(paiement) => updateBlock(block.id, { ...block, paiement: Math.max(paiement, 0) })}
                />
                <FrequencySelect
                  label="Frequence"
                  value={block.frequence}
                  onChange={(frequence) => updateBlock(block.id, { ...block, frequence: frequence as Frequency })}
                />
                <NumberField
                  label="Amortissement"
                  value={block.amortissement}
                  suffix="ans"
                  min={0}
                  step={1}
                  decimals={false}
                  onChange={(amortissement) => updateBlock(block.id, { ...block, amortissement: Math.max(amortissement, 0) })}
                />
              </FormGrid>
            </div>
          ))}

          <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-4">
            <p className="text-sm text-[var(--muted)]">Solde hypothecaire total consolide</p>
            <p className="mt-2 text-xl font-semibold text-[var(--primary-strong)]">
              {formatCurrency(mortgageBlocks.reduce((total, block) => total + block.soldeActuel, 0))}
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Apercu de projection"
        subtitle="Lecture rapide de la valeur, du solde et du capital rembourse a 2, 5 et 10 ans."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Metric label="Valeur projetee 2 ans" value={formatCurrency(projection2Ans.valeurProjetee)} />
          <Metric label="Solde projete 2 ans" value={formatCurrency(projection2Ans.soldeProjete)} />
          <Metric label="Valeur projetee 5 ans" value={formatCurrency(projection5Ans.valeurProjetee)} />
          <Metric label="Capital rembourse 5 ans" value={formatCurrency(projection5Ans.capitalRembourse)} />
          <Metric label="Valeur projetee 10 ans" value={formatCurrency(projection10Ans.valeurProjetee)} />
          <Metric label="Plus-value 10 ans" value={formatCurrency(projection10Ans.appreciation)} />
          <Metric label="Solde projete 10 ans" value={formatCurrency(projection10Ans.soldeProjete)} />
          <Metric label="Capital rembourse 10 ans" value={formatCurrency(projection10Ans.capitalRembourse)} />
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
