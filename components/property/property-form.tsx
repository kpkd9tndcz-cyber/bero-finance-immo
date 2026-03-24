"use client";

import { calculatePropertyAnalysis } from "@/lib/calculations";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { PropertyInput } from "@/lib/types";
import { FormGrid } from "@/components/ui/form-grid";
import { NumberField } from "@/components/ui/number-field";
import { SectionCard } from "@/components/ui/section-card";
import { TextField } from "@/components/ui/text-field";

const numericFields: Array<{
  key: Exclude<keyof PropertyInput, "id" | "nom">;
  label: string;
  kind: "currency" | "percent" | "years";
}> = [
  { key: "prixAchat", label: "Prix d'achat", kind: "currency" },
  { key: "miseDeFonds", label: "Mise de fonds", kind: "currency" },
  { key: "tauxInteret", label: "Taux d'interet", kind: "percent" },
  { key: "amortissement", label: "Amortissement", kind: "years" },
  { key: "fraisNotaire", label: "Frais de notaire", kind: "currency" },
  { key: "renovationsInitiales", label: "Renovations initiales", kind: "currency" },
  { key: "revenuLocatifMensuel", label: "Revenu locatif mensuel", kind: "currency" },
  { key: "vacance", label: "Vacance", kind: "percent" },
  { key: "taxesMunicipales", label: "Taxes municipales", kind: "currency" },
  { key: "taxesScolaires", label: "Taxes scolaires", kind: "currency" },
  { key: "assurances", label: "Assurances", kind: "currency" },
  { key: "entretien", label: "Entretien", kind: "currency" },
  { key: "gestion", label: "Gestion", kind: "currency" },
  { key: "deneigement", label: "Deneigement", kind: "currency" },
  { key: "pelouse", label: "Pelouse", kind: "currency" },
  { key: "reserveRemplacement", label: "Reserve de remplacement", kind: "currency" },
];

export function PropertyForm({
  property,
  onChange,
  onRemove,
}: {
  property: PropertyInput;
  onChange: (property: PropertyInput) => void;
  onRemove: () => void;
}) {
  const analysis = calculatePropertyAnalysis(property);

  return (
    <div className="space-y-5 rounded-[2rem] border border-[var(--border)] bg-white/45 p-4 sm:p-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onRemove}
          className="rounded-2xl border border-[rgba(180,76,63,0.22)] bg-[rgba(180,76,63,0.08)] px-4 py-2 text-sm font-semibold text-[var(--danger)] transition hover:bg-[rgba(180,76,63,0.14)]"
        >
          Enlever l&apos;immeuble
        </button>
      </div>
      <SectionCard title={property.nom || "Nouvelle propriete"} subtitle="Hypotheses et charges.">
        <FormGrid>
          <TextField
            label="Nom de la propriete"
            value={property.nom}
            onChange={(value) => onChange({ ...property, nom: value })}
          />
          {numericFields.map((field) => (
            <NumberField
              key={field.key}
              label={field.label}
              value={property[field.key]}
              min={0}
              prefix={field.kind === "currency" ? "$" : undefined}
              suffix={field.kind === "percent" ? "%" : field.kind === "years" ? "ans" : undefined}
              step={field.kind === "percent" ? 0.01 : 0.01}
              decimals={field.kind !== "years"}
              onChange={(value) => onChange({ ...property, [field.key]: Math.max(value, 0) })}
            />
          ))}
        </FormGrid>
      </SectionCard>

      <SectionCard title="Analyse de rentabilite" subtitle="Les ratios cles se recalculent en temps reel.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Metric label="Revenu brut annuel" value={formatCurrency(analysis.revenuBrutAnnuel)} />
          <Metric label="NOI" value={formatCurrency(analysis.noi)} />
          <Metric
            label="Paiement hypothecaire mensuel"
            value={formatCurrency(analysis.paiementHypothecaireMensuel)}
          />
          <Metric
            label="Paiement hypothecaire annuel"
            value={formatCurrency(analysis.paiementHypothecaireAnnuel)}
          />
          <Metric label="Cashflow mensuel" value={formatCurrency(analysis.cashflowMensuel)} />
          <Metric label="Cashflow annuel" value={formatCurrency(analysis.cashflowAnnuel)} />
          <Metric label="Rendement brut" value={formatPercent(analysis.rendementBrut)} />
          <Metric label="Cap rate" value={formatPercent(analysis.capRate)} />
          <Metric label="Cash-on-cash" value={formatPercent(analysis.cashOnCash)} />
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
