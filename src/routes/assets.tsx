import { createFileRoute } from "@tanstack/react-router";
import { RecordsPage } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/assets")({ head: () => meta("Assets"), component: Page });
function Page() {
  return <RecordsPage kind="assets" />;
}
