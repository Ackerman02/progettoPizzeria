// Layout protetto: verifica la sessione lato server e reindirizza al login se assente.
// Avvolge le pagine dashboard/menu/prenotazioni/impostazioni con la navigazione del CMS.
import { redirect } from "next/navigation";
import { getAdminCorrente } from "@/lib/auth";
import AdminChrome from "@/components/admin/AdminChrome";

export default async function ProtettoLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminCorrente();
  if (!admin) redirect("/admin/login");

  return <AdminChrome email={admin.email}>{children}</AdminChrome>;
}
