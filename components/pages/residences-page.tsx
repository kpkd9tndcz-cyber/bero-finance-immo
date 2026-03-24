"use client";

import { ResidenceForm } from "@/components/residences/residence-form";
import { useAppDataContext } from "@/components/providers/app-data-provider";
import { PageHeader } from "@/components/ui/page-header";

export function ResidencesPage() {
  const { data, updateResidence, addResidence, removeResidence } = useAppDataContext();

  return (
    <div>
      <PageHeader
        eyebrow="Residences"
        title="Suivi des residences et immeubles patrimoniaux"
        description="Entrez la valeur, le solde hypothecaire, le paiement mensuel, le taux et l'amortissement pour alimenter la plus-value et le capital rembourse du dashboard."
        actions={
          <button
            type="button"
            onClick={addResidence}
            className="rounded-2xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[var(--primary-strong)]"
          >
            Ajouter un bien
          </button>
        }
      />

      <div className="space-y-6">
        {data.residences.map((residence) => (
          <ResidenceForm
            key={residence.id}
            residence={residence}
            onChange={(nextResidence) => updateResidence(residence.id, nextResidence)}
            onRemove={() => removeResidence(residence.id)}
          />
        ))}
      </div>
    </div>
  );
}
