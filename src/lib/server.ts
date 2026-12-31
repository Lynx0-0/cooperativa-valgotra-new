import "server-only"
import { createClient } from "@supabase/supabase-js"
import nodemailer from "nodemailer"
import { AZIENDA } from "./azienda"

/** Client con il ruolo limitato "sito_server": può solo creare ordini e recessi. */
export function dbServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SITO_SERVER_KEY
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL o SITO_SERVER_KEY non configurati")
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

export const emailConfigurata = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)

/** Invia al cliente e avvisa la cooperativa. Restituisce true se il cliente è stato servito. */
export async function inviaEmail(a: string, oggetto: string, testo: string): Promise<boolean> {
  if (!emailConfigurata()) return false
  const porta = Number(process.env.SMTP_PORT || 465)
  const trasporto = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: porta,
    secure: porta === 465,
    requireTLS: porta !== 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  })
  const from = { name: AZIENDA.nome, address: process.env.SMTP_FROM || process.env.SMTP_USER! }
  const [cliente, interno] = await Promise.allSettled([
    trasporto.sendMail({ from, to: { name: "", address: a }, replyTo: AZIENDA.email, subject: oggetto, text: testo }),
    trasporto.sendMail({ from, to: process.env.EMAIL_NOTIFICHE || AZIENDA.email, subject: `[Sito] ${oggetto}`, text: testo }),
  ])
  for (const r of [cliente, interno]) if (r.status === "rejected") console.error("Invio email non riuscito:", r.reason?.code)
  return cliente.status === "fulfilled"
}

/** Accetta solo richieste JSON partite dal sito stesso e di dimensione ragionevole. */
export async function leggiRichiesta(req: Request): Promise<Record<string, unknown> | null> {
  const sito = req.headers.get("sec-fetch-site")
  if (sito && sito !== "same-origin") return null
  if (!req.headers.get("content-type")?.startsWith("application/json")) return null
  const testo = await req.text()
  if (testo.length > 20_000) return null
  try {
    const dati = JSON.parse(testo)
    return dati && typeof dati === "object" && !Array.isArray(dati) ? dati : null
  } catch {
    return null
  }
}

export const dataOra = (iso: string) =>
  new Intl.DateTimeFormat("it-IT", { dateStyle: "long", timeStyle: "medium", timeZone: "Europe/Rome" }).format(new Date(iso))

/** I messaggi con questi codici sono scritti da noi nel database e mostrabili all'utente. */
export function erroreDb(error: { code?: string; message: string }) {
  const nostro = error.code === "22023" || error.code === "54000"
  if (!nostro) console.error("Errore database:", error.code, error.message)
  return Response.json(
    { errore: nostro ? error.message : "Servizio momentaneamente non disponibile" },
    { status: error.code === "22023" ? 400 : error.code === "54000" ? 429 : 500 }
  )
}
