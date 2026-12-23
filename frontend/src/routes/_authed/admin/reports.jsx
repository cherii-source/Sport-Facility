import { createFileRoute } from "@tanstack/react-router";
import ReportView from "@/components/admin/ReportView";

export const Route = createFileRoute("/_authed/admin/reports")({
  ssr: false,
  head: () => ({ meta: [{ title: "Monthly report — BINUS Sport Admin" }] }),
  component: ReportView,
});
