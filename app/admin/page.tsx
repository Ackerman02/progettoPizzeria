// /admin → reindirizza alla dashboard (il layout protetto gestirà l'eventuale login).
import { redirect } from "next/navigation";

export default function AdminIndex() {
  redirect("/admin/dashboard");
}
