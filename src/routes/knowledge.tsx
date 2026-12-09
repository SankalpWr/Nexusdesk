import { createFileRoute } from "@tanstack/react-router";
import { Knowledge } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/knowledge")({
  head: () => meta("Knowledge"),
  component: Page,
});
function Page() {
  return <Knowledge />;
}
