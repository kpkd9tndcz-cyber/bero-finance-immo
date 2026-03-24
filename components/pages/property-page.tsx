"use client";

import { PropertyForm } from "@/components/property/property-form";
import { useAppDataContext } from "@/components/providers/app-data-provider";
import { PageHeader } from "@/components/ui/page-header";

export function PropertyPage() {
  const { data, updateProperty, addProperty, removeProperty } = useAppDataContext();

  return (
    <div>
      <PageHeader
        eyebrow="Immeuble"
        title="Analyse de rentabilite immobiliere"
        description="Simulez la performance d'un immeuble locatif, de l'achat jusqu'au cashflow annuel."
        actions={
          <button
            type="button"
            onClick={addProperty}
            className="rounded-2xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[var(--primary-strong)]"
          >
            Ajouter un immeuble
          </button>
        }
      />
      <div className="space-y-6">
        {data.proprietes.map((property) => (
          <PropertyForm
            key={property.id}
            property={property}
            onChange={(nextProperty) => updateProperty(property.id, nextProperty)}
            onRemove={() => removeProperty(property.id)}
          />
        ))}
      </div>
    </div>
  );
}
