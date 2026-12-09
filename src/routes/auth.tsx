import { createFileRoute } from "@tanstack/react-router";
import { Auth } from "@/features/itsm/auth";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/auth")({ head: () => meta("Auth"), component: Page });
function Page() {
  return <Auth />;
}
