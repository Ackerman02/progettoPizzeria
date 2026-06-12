// ─────────────────────────────────────────────────────────────
// Autenticazione custom — nessuna libreria auth esterna.
// Hash password con bcrypt, sessioni persistite sulla tabella `Sessione`,
// token in un cookie HTTP-only di 7 giorni.
// ─────────────────────────────────────────────────────────────
import { cookies } from "next/headers";
import bcrypt from "bcrypt";
import { randomUUID } from "crypto";
import type { Admin } from "@prisma/client";
import { prisma } from "./prisma";

const SALT_ROUNDS = 10;
const COOKIE_NAME = "sessione";
const DURATA_GIORNI = 7;

/** Calcola l'hash bcrypt di una password in chiaro. */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/** Verifica una password in chiaro contro un hash bcrypt. */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Crea una nuova sessione per l'admin indicato e imposta il cookie HTTP-only.
 * Il token è un UUID casuale; la scadenza è a 7 giorni.
 */
export async function creaSessione(adminId: string): Promise<string> {
  const token = randomUUID();
  const scadenza = new Date(Date.now() + DURATA_GIORNI * 24 * 60 * 60 * 1000);

  await prisma.sessione.create({
    data: { adminId, token, scadenza },
  });

  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURATA_GIORNI * 24 * 60 * 60,
  });

  return token;
}

/**
 * Verifica un token di sessione: controlla esistenza e scadenza.
 * Ritorna l'Admin associato oppure null. Le sessioni scadute vengono eliminate.
 */
export async function verificaSessione(token?: string): Promise<Admin | null> {
  if (!token) return null;

  const sessione = await prisma.sessione.findUnique({
    where: { token },
    include: { admin: true },
  });

  if (!sessione) return null;

  if (sessione.scadenza.getTime() < Date.now()) {
    // Pulizia della sessione scaduta
    await prisma.sessione.delete({ where: { id: sessione.id } }).catch(() => {});
    return null;
  }

  return sessione.admin;
}

/** Elimina la sessione (logout) e rimuove il cookie. */
export async function eliminaSessione(token?: string): Promise<void> {
  if (token) {
    await prisma.sessione.deleteMany({ where: { token } }).catch(() => {});
  }
  cookies().delete(COOKIE_NAME);
}

/**
 * Helper per server components e route handler: legge il cookie di sessione
 * dalla richiesta corrente e ritorna l'Admin autenticato (o null).
 */
export async function getAdminCorrente(): Promise<Admin | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  return verificaSessione(token);
}

export const SESSIONE_COOKIE = COOKIE_NAME;
