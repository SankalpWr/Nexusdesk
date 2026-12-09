import { createFileRoute } from "@tanstack/react-router";
import { Workflows } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/workflows")({
  head: () => meta("Workflows"),
  component: Page,
});
function Page() {
  return <Workflows />;
}
