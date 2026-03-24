import { AppShell } from "@/components/layout/app-shell";
import { ExecutiveDashboardPage } from "@/components/pages/executive-dashboard-page";

export default function ExecutiveRoute() {
  return (
    <AppShell>
      <ExecutiveDashboardPage />
    </AppShell>
  );
}
