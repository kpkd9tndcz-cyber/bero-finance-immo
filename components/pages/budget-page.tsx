"use client";

import { BudgetForm } from "@/components/budget/budget-form";
import { useAppDataContext } from "@/components/providers/app-data-provider";
import { PageHeader } from "@/components/ui/page-header";

export function BudgetPage() {
  const { data, updateBudget } = useAppDataContext();

  return (
    <div>
      <PageHeader
        eyebrow="Budget"
        title="Analyse du budget familial"
        description="Suivez vos revenus et depenses mensuels, puis mesurez instantanement le surplus ou le deficit projete."
      />
      <BudgetForm budget={data.budget} onChange={updateBudget} />
    </div>
  );
}
