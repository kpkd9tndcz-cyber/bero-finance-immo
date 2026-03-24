"use client";

import { NetWorthForm } from "@/components/net-worth/net-worth-form";
import { useAppDataContext } from "@/components/providers/app-data-provider";
import { PageHeader } from "@/components/ui/page-header";

export function NetWorthPage() {
  const { data, updateValeurNette } = useAppDataContext();

  return (
    <div>
      <PageHeader
        eyebrow="Valeur nette"
        title="Bilan patrimonial"
        description="Rassemblez vos actifs et vos passifs pour suivre l'evolution reelle de votre richesse nette."
      />
      <NetWorthForm
        data={data.valeurNette}
        residences={data.residences}
        settings={data.parametres}
        onChange={updateValeurNette}
      />
    </div>
  );
}
