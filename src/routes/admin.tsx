import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { RoleGate } from "@/components/RoleGate";

export const Route = createFileRoute("/admin")({
  component: () => (
    <RoleGate roles={["owner", "staff"]}>
      <AdminLayout />
    </RoleGate>
  ),
});
