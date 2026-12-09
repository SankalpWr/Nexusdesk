import { createFileRoute } from "@tanstack/react-router";
import { CommandCenter } from "@/features/itsm/command-center";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/")({
  head: () => meta("AI Command Center"),
  component: Page,
});
function Page() {
  return <CommandCenter />;
}
