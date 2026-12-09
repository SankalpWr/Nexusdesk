import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/features/itsm/modules";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/overview")({
  head: () => meta("Overview"),
  component: Page,
});
function Page() {
  return <Overview />;
}
