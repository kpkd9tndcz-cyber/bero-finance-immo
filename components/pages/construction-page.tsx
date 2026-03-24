"use client";

import { useAppDataContext } from "@/components/providers/app-data-provider";
import { FormGrid } from "@/components/ui/form-grid";
import { NumberField } from "@/components/ui/number-field";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { TextField } from "@/components/ui/text-field";
import { calculateConstructionAnalysis } from "@/lib/calculations";
import { formatCurrency, formatPercent } from "@/lib/format";

export function ConstructionPage() {
  const { data, updateConstruction } = useAppDataContext();
  const project = data.construction;
  const analysis = calculateConstructionAnalysis(project);

  return (
    <div>
      <PageHeader
        eyebrow="Construction"
        title="Faisabilite d'un immeuble locatif"
        description="Comparez le cout total du projet, le potentiel locatif et la valeur bancaire estimee pour voir si vous creez de l'equite des le jour 1."
      />

      <SectionCard title="Hypotheses du projet" subtitle="Couts, revenus et cap rate bancaire." className="mb-6">
        <FormGrid>
          <TextField
            label="Nom du projet"
            value={project.nomProjet}
            onChange={(value) => updateConstruction({ ...project, nomProjet: value })}
          />
          <NumberField label="Cout du terrain" value={project.coutTerrain} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, coutTerrain: Math.max(value, 0) })} />
          <NumberField label="Cout de construction" value={project.coutConstruction} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, coutConstruction: Math.max(value, 0) })} />
          <NumberField label="Honoraires professionnels" value={project.coutProfessionnels} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, coutProfessionnels: Math.max(value, 0) })} />
          <NumberField label="Cout de financement" value={project.coutFinancement} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, coutFinancement: Math.max(value, 0) })} />
          <NumberField label="Contingence" value={project.coutContingence} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, coutContingence: Math.max(value, 0) })} />
          <NumberField label="Autres couts" value={project.coutAutres} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, coutAutres: Math.max(value, 0) })} />
          <NumberField label="Revenus locatifs mensuels bruts" value={project.revenusLocatifsMensuelsBruts} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, revenusLocatifsMensuelsBruts: Math.max(value, 0) })} />
          <NumberField label="Vacance" value={project.vacance} suffix="%" step={0.01} onChange={(value) => updateConstruction({ ...project, vacance: Math.max(value, 0) })} />
          <NumberField label="Taxes municipales" value={project.taxesMunicipales} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, taxesMunicipales: Math.max(value, 0) })} />
          <NumberField label="Taxes scolaires" value={project.taxesScolaires} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, taxesScolaires: Math.max(value, 0) })} />
          <NumberField label="Assurances" value={project.assurances} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, assurances: Math.max(value, 0) })} />
          <NumberField label="Entretien" value={project.entretien} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, entretien: Math.max(value, 0) })} />
          <NumberField label="Gestion" value={project.gestion} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, gestion: Math.max(value, 0) })} />
          <NumberField label="Deneigement" value={project.deneigement} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, deneigement: Math.max(value, 0) })} />
          <NumberField label="Pelouse" value={project.pelouse} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, pelouse: Math.max(value, 0) })} />
          <NumberField label="Reserve de remplacement" value={project.reserveRemplacement} prefix="$" step={0.01} onChange={(value) => updateConstruction({ ...project, reserveRemplacement: Math.max(value, 0) })} />
          <NumberField label="Cap rate bancaire" value={project.capRateBancaire} suffix="%" step={0.01} onChange={(value) => updateConstruction({ ...project, capRateBancaire: Math.max(value, 0.1) })} />
          <NumberField label="Part non residentielle" value={project.partNonResidentielle} suffix="%" step={0.01} onChange={(value) => updateConstruction({ ...project, partNonResidentielle: Math.min(Math.max(value, 0), 100) })} helper="0 % si le projet est 100 % residentiel." />
        </FormGrid>
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <SectionCard title="Lecture financiere" subtitle="Estimation rapide de la valeur economique du projet.">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Metric label="Cout total du projet" value={formatCurrency(analysis.coutTotalProjet)} />
            <Metric label="Revenu brut annuel" value={formatCurrency(analysis.revenuBrutAnnuel)} />
            <Metric label="NOI" value={formatCurrency(analysis.noi)} />
            <Metric label="Cap rate du projet" value={formatPercent(analysis.capRateProjet)} />
            <Metric label="Valeur bancaire au cap rate" value={formatCurrency(analysis.valeurBancaireCapRate)} />
            <Metric label="Equite creee jour 1" value={formatCurrency(analysis.equiteJour1)} strong={analysis.equiteJour1 >= 0} />
          </div>
        </SectionCard>

        <SectionCard title="Financement" subtitle="Hypothese simplifiee de mise de fonds type SCHL / APH Select.">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
            <Metric label="Mise de fonds requise" value={formatCurrency(analysis.miseDeFondsSCHL)} />
            <Metric label="Financement maximal estime" value={formatCurrency(analysis.financementMaxSCHL)} />
          </div>
          <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
            Hypothese simplifiee : jusqu&apos;a 95 % de financement sur la portion residentielle admissible et 75 % sur la portion non residentielle. La structure finale dependra du programme, du dossier et du rendement social/energetique vise.
          </p>
        </SectionCard>
      </div>
    </div>
  );
}

function Metric({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/75 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className={`mt-2 text-xl font-semibold ${strong ? "text-[var(--success)]" : "text-[var(--primary-strong)]"}`}>
        {value}
      </p>
    </div>
  );
}
