import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { CsSettingsView } from "@/components/admin/settings-view";

export const metadata = { title: "Settings" };

export default async function TeamSettings() {
  const u = await requireUser(["cs", "employee"]);
  if (u.role !== "cs") redirect("/team");
  const [titles, servicing] = await Promise.all([
    db.taskTitle.findMany({ orderBy: { name: "asc" } }),
    db.servicingType.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <CsSettingsView
      titles={titles.map((t) => ({ id: t.id, name: t.name, status: t.status }))}
      servicing={servicing.map((s) => ({ id: s.id, name: s.name, status: s.status, short: s.shortDescription ?? "" }))}
    />
  );
}
