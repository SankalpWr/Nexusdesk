import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/settings")({
  head: () => meta("Settings"),
  component: Page,
});
function Page() {
  return <SettingsPage />;
}
