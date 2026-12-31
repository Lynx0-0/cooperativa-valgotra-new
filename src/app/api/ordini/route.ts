import { AZIENDA, DENOMINAZIONE, NEGOZIO_ATTIVO, VERSIONE_CONDIZIONI } from "@/lib/azienda"
import { dataOra, dbServer, emailConfigurata, erroreDb, inviaEmail, leggiRichiesta } from "@/lib/server"
import { condizioniTesto } from "@/lib/condizioni"

type Riga = { product_name: string; quantity: number; price: number }

// Tempo sufficiente per l'invio delle email
export const maxDuration = 30

export async function POST(req: Request) {
  // Senza email non possiamo dare la conferma su supporto durevole dovuta per legge
  if (!NEGOZIO_ATTIVO || !emailConfigurata())
    return Response.json({ errore: "Gli ordini online non sono ancora attivi. Contattaci per telefono." }, { status: 503 })

  const dati = await leggiRichiesta(req)
  if (!dati) return Response.json({ errore: "Richiesta non valida" }, { status: 400 })
  if (dati.condizioni !== true)
    return Response.json({ errore: "Devi accettare le condizioni di vendita" }, { status: 400 })

  const { data, error } = await dbServer().rpc("crea_ordine", {
    p_customer: dati.customer,
    p_items: dati.items,
    p_terms_version: VERSIONE_CONDIZIONI,
  })
  if (error) return erroreDb(error)

  const euro = (n: number) => new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(n)
  const cliente = dati.customer as { name: string; surname: string; phone: string; email: string }
  const riepilogo = [
    `CONFERMA DELL'ORDINE n. ${data.number}`,
    `Data: ${dataOra(data.created_at)}`,
    `Cliente: ${cliente.name} ${cliente.surname} - tel. ${cliente.phone}`,
    "",
    ...(data.items as Riga[]).map((r) => `- ${r.product_name}: ${r.quantity} x ${euro(r.price)} = ${euro(r.price * r.quantity)}`),
    "",
    `TOTALE (IVA inclusa): ${euro(data.total)}`,
    "Pagamento: al ritiro. Consegna: ritiro presso la nostra sede, senza costi aggiuntivi.",
    `Sede: ${AZIENDA.sede}`,
    "Ti contatteremo per concordare il giorno del ritiro.",
    "",
    condizioniTesto(process.env.SITE_URL),
    "",
    DENOMINAZIONE,
    `${AZIENDA.email} - ${AZIENDA.telefono}`,
  ].join("\n")

  const inviata = await inviaEmail(cliente.email.trim(), `Conferma ordine n. ${data.number}`, riepilogo)
  return Response.json({ numero: data.number, riepilogo, emailInviata: inviata })
}
