import { createFileRoute } from "@tanstack/react-router";
import { AgentsHub } from "@/features/itsm/agents";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/agents")({ head: () => meta("Agents"), component: Page });
function Page() {
  return <AgentsHub />;
}
