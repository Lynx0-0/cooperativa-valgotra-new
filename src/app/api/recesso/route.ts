import { DENOMINAZIONE } from "@/lib/azienda"
import { dataOra, dbServer, erroreDb, inviaEmail, leggiRichiesta } from "@/lib/server"

const testo = (v: unknown) => (typeof v === "string" ? v.trim() : "")

// Tempo sufficiente per l'invio delle email
export const maxDuration = 30

export async function POST(req: Request) {
  const dati = await leggiRichiesta(req)
  if (!dati) return Response.json({ errore: "Richiesta non valida" }, { status: 400 })
  const nome = testo(dati.nome), email = testo(dati.email), ordine = testo(dati.ordine), note = testo(dati.note)

  const { data, error } = await dbServer().rpc("registra_recesso", {
    p_name: nome, p_email: email, p_order_number: ordine, p_notes: note || null,
  })
  if (error) return erroreDb(error)

  const ricevuta = [
    "AVVISO DI RICEVIMENTO DELLA DICHIARAZIONE DI RECESSO",
    `Trasmessa il: ${dataOra(data.created_at)}`,
    `Riferimento: ${data.id}`,
    "",
    "Testo della dichiarazione:",
    `Io sottoscritto/a ${nome} comunico a ${DENOMINAZIONE} il recesso dal contratto di vendita relativo all'ordine n. ${ordine}.`,
    ...(note ? [`Note: ${note}`] : []),
    `Recapito per la conferma: ${email}`,
    "",
    "Questo avviso conferma la ricezione della dichiarazione. Ti contatteremo per la restituzione dei beni e il rimborso.",
  ].join("\n")

  const inviata = await inviaEmail(email, `Ricevuta recesso ordine n. ${ordine.replace(/\s+/g, " ")}`, ricevuta)
  return Response.json({ ricevuta, emailInviata: inviata })
}
