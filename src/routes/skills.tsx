import { createFileRoute } from "@tanstack/react-router";
import { RecordsPage } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/skills")({ head: () => meta("Skills"), component: Page });
function Page() {
  return <RecordsPage kind="skills" />;
}
