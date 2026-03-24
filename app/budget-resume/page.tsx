import { AppShell } from "@/components/layout/app-shell";
import { BudgetSummaryPage } from "@/components/pages/budget-summary-page";

export default function BudgetResumeRoute() {
  return (
    <AppShell>
      <BudgetSummaryPage />
    </AppShell>
  );
}
