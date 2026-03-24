import { AppShell } from "@/components/layout/app-shell";
import { SettingsPage } from "@/components/pages/settings-page";

export default function SettingsRoute() {
  return (
    <AppShell>
      <SettingsPage />
    </AppShell>
  );
}
