import { createFileRoute } from "@tanstack/react-router";
import { Memory } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/memory")({ head: () => meta("Memory"), component: Page });
function Page() {
  return <Memory />;
}
