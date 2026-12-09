import { createFileRoute } from "@tanstack/react-router";
import { ActivityPage } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/activity")({
  head: () => meta("Activity"),
  component: Page,
});
function Page() {
  return <ActivityPage />;
}
