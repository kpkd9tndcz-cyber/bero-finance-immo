import { AppShell } from "@/components/layout/app-shell";
import { BudgetPage } from "@/components/pages/budget-page";

export default function BudgetRoute() {
  return (
    <AppShell>
      <BudgetPage />
    </AppShell>
  );
}
