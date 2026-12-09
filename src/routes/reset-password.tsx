import { createFileRoute } from "@tanstack/react-router";
import { ResetPassword } from "@/features/itsm/auth";
import { meta } from "@/features/itsm/data";
export const Route = createFileRoute("/reset-password")({
  head: () => meta("Reset Password"),
  component: Page,
});
function Page() {
  return <ResetPassword />;
}
