// POST /api/admin-login — autentica un admin e crea la sessione.
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, creaSessione } from "@/lib/auth";

export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ errore: "Richiesta non valida" }, { status: 400 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  // Messaggio di errore volutamente generico: non rivelare quale campo è errato.
  const ERRORE = { errore: "Email o password non corretti" };

  if (!email || !password) {
    return NextResponse.json(ERRORE, { status: 401 });
  }

  const admin = await prisma.admin.findUnique({ where: { email } });

  // Se l'email non esiste eseguiamo comunque un confronto bcrypt "dummy" così che il
  // tempo di risposta non riveli quali email sono registrate (anti user-enumeration).
  const hashDaVerificare =
    admin?.password ?? "$2b$10$Kz2NE9qrHIlxQtjpeXSQYOlg0nMx0VkpQSkAWsn.nC6HOaFnHL5Gi";
  const valida = await verifyPassword(password, hashDaVerificare);

  if (!admin || !valida) {
    return NextResponse.json(ERRORE, { status: 401 });
  }

  await creaSessione(admin.id);
  return NextResponse.json({ ok: true });
}
