import { createFileRoute } from "@tanstack/react-router";
import { Approvals } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/approvals")({
  head: () => meta("Approvals"),
  component: Page,
});
function Page() {
  return <Approvals />;
}
