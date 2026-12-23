import { createFileRoute } from "@tanstack/react-router";
import HomeView from "@/components/home/HomeView";

export const Route = createFileRoute("/_authed/")({
  ssr: false,
  head: () => ({ meta: [{ title: "Book a facility — BINUS Sport" }] }),
  component: HomeView,
});
