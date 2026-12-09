import { createFileRoute } from "@tanstack/react-router";
import { Incidents } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/incidents")({
  head: () => meta("Incidents"),
  component: Page,
});
function Page() {
  return <Incidents />;
}
