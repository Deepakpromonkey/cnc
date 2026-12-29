import { fullName, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { notifsFor, prefsFor } from "@/lib/queries";
import { ClientContact } from "@/components/client/forms";
import { Shell, type NavItem } from "@/components/shell";
import "./client.css";

export const dynamic = "force-dynamic";

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser(["client"]);
  // A client with no brand gets an empty shell, not a crash on an empty UUID.
  const brandId = { in: u.brandId ? [u.brandId] : [] };
  const [brand, approvals, due, notifs] = await Promise.all([
    u.brandId ? db.brand.findUnique({ where: { id: u.brandId }, select: { name: true, pocPhone: true } }) : null,
    db.task.count({ where: { brandId, shareWithClient: true, status: { isClientGate: true } } }),
    db.invoice.count({ where: { brandId, status: { in: ["sent", "viewed", "overdue"] } } }),
    notifsFor(u.id),
  ]);
  const nav: NavItem[] = [
    { href: "/client", label: "Home", icon: "today" },
    { href: "/client/approvals", label: "Approvals", icon: "approvals", count: approvals, hot: true },
    { href: "/client/work", label: "Work", icon: "tasks" },
    { href: "/client/projects", label: "Projects", icon: "brands" },
    { href: "/client/requests", label: "Requests", icon: "requests" },
    { href: "/client/money", label: "Invoices", icon: "money", count: due, hot: true },
    { href: "/client/announce", label: "Notices", icon: "announce" },
    { href: "/client/profile", label: "Your brand", icon: "profile" },
  ];
  return (
    <ClientContact name={fullName(u)} phone={u.mobile || u.whatsappNo || brand?.pocPhone || ""}>
    <Shell portal="client" tagline="Badelog · Client" nav={nav} notifs={notifs} prefs={prefsFor(u)}
      me={{ name: fullName(u), sub: brand?.name ?? "" }} impersonating={!!u.impersonatorId}>
      {children}
    </Shell>
    </ClientContact>
  );
}
