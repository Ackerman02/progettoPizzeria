// Layout radice dell'area admin: carica gli stili del CMS e applica il tema chiaro.
// L'autenticazione è gestita dal layout del gruppo (protetto), così che la pagina
// di login resti accessibile senza sessione.
import "./admin.css";

export const metadata = {
  title: "CMS — Pizzeria da Napoli",
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-app">{children}</div>;
}
