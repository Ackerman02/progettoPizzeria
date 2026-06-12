// POST /api/admin-logout — elimina la sessione corrente e rimuove il cookie.
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eliminaSessione, SESSIONE_COOKIE } from "@/lib/auth";

export async function POST() {
  const token = cookies().get(SESSIONE_COOKIE)?.value;
  await eliminaSessione(token);
  return NextResponse.json({ ok: true });
}
