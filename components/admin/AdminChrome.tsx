"use client";
// Navigazione del CMS: sidebar su desktop, bottom-nav su mobile. Include il logout.
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

const VOCI = [
  { href: "/admin/dashboard", ico: "📊", label: "Dashboard" },
  { href: "/admin/menu", ico: "🍕", label: "Menù" },
  { href: "/admin/prenotazioni", ico: "📅", label: "Prenotazioni" },
  { href: "/admin/impostazioni", ico: "⚙️", label: "Impostazioni" },
];

export default function AdminChrome({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/admin-logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">🍕 Pizzeria da Napoli</div>
        {VOCI.map((v) => (
          <Link
            key={v.href}
            href={v.href}
            className={`admin-navlink ${pathname === v.href ? "active" : ""}`}
          >
            <span className="ico">{v.ico}</span>
            {v.label}
          </Link>
        ))}
        <button className="admin-navlink admin-logout" onClick={logout}>
          <span className="ico">🚪</span>
          Esci
        </button>
      </aside>

      <main className="admin-main">{children}</main>

      <nav className="admin-bottomnav">
        {VOCI.map((v) => (
          <Link
            key={v.href}
            href={v.href}
            className={`admin-navlink ${pathname === v.href ? "active" : ""}`}
          >
            <span className="ico">{v.ico}</span>
            {v.label}
          </Link>
        ))}
        <button className="admin-navlink" onClick={logout}>
          <span className="ico">🚪</span>
          Esci
        </button>
      </nav>
    </div>
  );
}
