import { createFileRoute } from "@tanstack/react-router";
import { RecordsPage } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/service-requests")({
  head: () => meta("Service Requests"),
  component: Page,
});
function Page() {
  return <RecordsPage kind="service-requests" />;
}
