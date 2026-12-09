import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/analytics")({
  head: () => meta("Analytics"),
  component: Page,
});
function Page() {
  return <Overview analytics />;
}
