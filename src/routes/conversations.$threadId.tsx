import { createFileRoute } from "@tanstack/react-router";
import { CommandCenter } from "@/features/itsm/command-center";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/conversations/$threadId")({
  head: () => meta("AI Conversation"),
  component: Page,
});
function Page() {
  const { threadId } = Route.useParams();
  return <CommandCenter key={threadId} threadId={threadId} />;
}
