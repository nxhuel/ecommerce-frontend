import { createFileRoute } from "@tanstack/react-router";
import { Users } from "./admin.clientes";

export const Route = createFileRoute("/admin/empleados")({ component: () => Users("staff") });
