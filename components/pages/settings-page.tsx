"use client";

import { useRef, useState } from "react";
import { useAppDataContext } from "@/components/providers/app-data-provider";
import { FormGrid } from "@/components/ui/form-grid";
import { NumberField } from "@/components/ui/number-field";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";

export function SettingsPage() {
  const { data, updateParametres, importData } = useAppDataContext();
  const settings = data.parametres;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string>("");

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const timestamp = new Date().toISOString().slice(0, 10);
    anchor.href = url;
    anchor.download = `bero-finance-immo-${timestamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setMessage("Export termine. Le fichier JSON a ete telecharge.");
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const content = await file.text();
      const parsed = JSON.parse(content) as Record<string, unknown>;

      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new Error("format invalide");
      }

      importData(parsed);
      setMessage("Import termine. Les donnees ont ete rechargees dans l'application.");
      event.target.value = "";
    } catch {
      setMessage("Impossible d'importer ce fichier. Verifiez qu'il s'agit bien d'un export JSON de l'application.");
      event.target.value = "";
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Parametres"
        title="Hypotheses globales"
        description="Ajustez les taux de prise de valeur utilises dans les projections de valeur nette, les simulations de placements et sauvegardez vos donnees."
      />

      <SectionCard
        title="Croissance annuelle"
        subtitle="Ces taux sont appliques automatiquement aux projections 2 ans, 5 ans et 10 ans."
        className="mb-6"
      >
        <FormGrid>
          <NumberField
            label="Taux d'appreciation immobiliere annuel"
            value={settings.tauxAppreciationImmobiliere}
            suffix="%"
            step={0.01}
            min={0}
            onChange={(value) =>
              updateParametres({ ...settings, tauxAppreciationImmobiliere: Math.max(value, 0) })
            }
            helper="Par defaut 4 % pour maison, chalet et immeubles."
          />
          <NumberField
            label="Taux de prise de valeur des placements"
            value={settings.tauxAppreciationPlacements}
            suffix="%"
            step={0.01}
            min={0}
            onChange={(value) =>
              updateParametres({ ...settings, tauxAppreciationPlacements: Math.max(value, 0) })
            }
            helper="Par defaut 7 % pour les placements financiers."
          />
          <NumberField
            label="Taux de rendement par defaut des placements"
            value={settings.tauxRendementPlacementsParDefaut}
            suffix="%"
            step={0.01}
            min={0}
            onChange={(value) =>
              updateParametres({ ...settings, tauxRendementPlacementsParDefaut: Math.max(value, 0) })
            }
            helper="Utilise lorsqu'un placement detaille n'a pas de taux specifique."
          />
        </FormGrid>
      </SectionCard>

      <SectionCard
        title="Parametres REEE"
        subtitle="La subvention et le rendement du REEE sont geres ici, sans constante codee en dur."
        className="mb-6"
      >
        <FormGrid>
          <NumberField
            label="Taux de subvention"
            value={settings.reee.tauxSubvention}
            suffix="%"
            step={0.01}
            min={0}
            onChange={(value) =>
              updateParametres({
                ...settings,
                reee: {
                  ...settings.reee,
                  tauxSubvention: Math.max(value, 0),
                },
              })
            }
          />
          <NumberField
            label="Plafond annuel applicable"
            value={settings.reee.plafondAnnuel}
            prefix="$"
            step={0.01}
            min={0}
            onChange={(value) =>
              updateParametres({
                ...settings,
                reee: {
                  ...settings.reee,
                  plafondAnnuel: Math.max(value, 0),
                },
              })
            }
          />
          <NumberField
            label="Rendement par defaut REEE"
            value={settings.reee.tauxRendementParDefaut}
            suffix="%"
            step={0.01}
            min={0}
            onChange={(value) =>
              updateParametres({
                ...settings,
                reee: {
                  ...settings.reee,
                  tauxRendementParDefaut: Math.max(value, 0),
                },
              })
            }
          />
        </FormGrid>
      </SectionCard>

      <SectionCard
        title="Sauvegarde des donnees"
        subtitle="Exportez un fichier JSON pour garder une copie externe, puis reimportez-le plus tard si necessaire."
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleExport}
            className="rounded-2xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[var(--primary-strong)]"
          >
            Exporter mes donnees
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-2xl border border-[var(--border)] bg-white/80 px-5 py-3 text-sm font-semibold text-[var(--primary-strong)] transition hover:bg-white"
          >
            Importer un fichier JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
        {message ? <p className="mt-4 text-sm text-[var(--muted)]">{message}</p> : null}
      </SectionCard>
    </div>
  );
}
