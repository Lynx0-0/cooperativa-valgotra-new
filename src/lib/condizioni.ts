import { AZIENDA, DENOMINAZIONE } from "./azienda"

/** Condizioni di vendita: stesso testo nella pagina del sito e nell'email di conferma. */
export const CONDIZIONI: { titolo: string; paragrafi: string[] }[] = [
  { titolo: "Venditore", paragrafi: [
    `I prodotti sono venduti da ${DENOMINAZIONE}, ${AZIENDA.sede}${AZIENDA.partitaIva ? `, P. IVA ${AZIENDA.partitaIva}` : ""}. Contatti: ${AZIENDA.email}, ${AZIENDA.telefono}${AZIENDA.pec ? `, PEC ${AZIENDA.pec}` : ""}.`,
  ]},
  { titolo: "Prodotti e prezzi", paragrafi: [
    "Le caratteristiche essenziali sono indicate nella scheda di ogni prodotto. I prezzi sono in euro e comprendono l'IVA. Il ritiro in sede non ha costi aggiuntivi.",
  ]},
  { titolo: "Ordine e conclusione del contratto", paragrafi: [
    "Per ordinare: aggiungi i prodotti al carrello, controlla quantità e totale, inserisci i tuoi dati e premi “Ordina con obbligo di pagamento”. Fino a quel momento puoi correggere i dati o tornare al carrello.",
    "Il contratto è concluso, in lingua italiana, quando ricevi l'email di conferma. L'ordine viene archiviato nei nostri sistemi; ne ricevi copia via email insieme a queste condizioni.",
  ]},
  { titolo: "Pagamento e consegna", paragrafi: [
    "Il pagamento avviene al ritiro presso la nostra sede. Ti contattiamo per concordare il giorno: salvo diverso accordo, i prodotti sono disponibili entro 30 giorni dall'ordine.",
  ]},
  { titolo: "Diritto di recesso", paragrafi: [
    "Se sei un consumatore puoi recedere entro 14 giorni dal giorno in cui ritiri i beni, senza indicare il motivo. In caso di ordine consegnato in più volte, il termine decorre dall'ultimo bene.",
    "Puoi usare la funzione online “Recedere dal contratto qui”, disponibile in fondo a ogni pagina del sito, oppure scriverci via email o posta con una dichiarazione esplicita. Il termine è rispettato se invii la comunicazione prima della scadenza.",
    "Rimborsiamo tutti i pagamenti ricevuti entro 14 giorni dalla comunicazione di recesso, con lo stesso mezzo di pagamento salvo diverso accordo e senza spese. Possiamo trattenere il rimborso finché non abbiamo ricevuto i beni o la prova della spedizione.",
    "Devi restituire i beni entro 14 giorni dalla comunicazione. Le spese dirette di restituzione sono a tuo carico. Rispondi solo della diminuzione di valore causata da un uso diverso da quello necessario per verificare natura, caratteristiche e funzionamento.",
    "Il recesso è escluso nei casi previsti dall'art. 59 del Codice del consumo, ad esempio per beni confezionati su misura o personalizzati e per beni che rischiano di deteriorarsi rapidamente.",
  ]},
  { titolo: "Garanzia legale di conformità", paragrafi: [
    "Tutti i beni venduti ai consumatori sono coperti dalla garanzia legale di conformità (artt. 128 e seguenti del Codice del consumo): il venditore risponde dei difetti che si manifestano entro due anni dalla consegna.",
    "In caso di difetto hai diritto al ripristino gratuito della conformità, scegliendo tra riparazione e sostituzione, salvo che il rimedio scelto sia impossibile o eccessivamente oneroso; nei casi previsti dalla legge, alla riduzione del prezzo o alla risoluzione del contratto. Se scegli la riparazione, la garanzia è prolungata una sola volta di dodici mesi.",
    "Per usarla basta contattarci ai recapiti indicati sopra.",
  ]},
  { titolo: "Reclami e controversie", paragrafi: [
    `Puoi inviare un reclamo a ${AZIENDA.email} o per posta alla nostra sede. Se il reclamo non viene risolto, puoi rivolgerti a un organismo di risoluzione alternativa delle controversie (ADR) iscritto negli elenchi previsti dagli artt. 141 e seguenti del Codice del consumo.`,
    "Al contratto si applica la legge italiana. Per i consumatori è competente il giudice del luogo di residenza o domicilio, se in Italia.",
  ]},
  { titolo: "Modulo tipo di recesso", paragrafi: [
    `(da compilare e restituire solo se desideri recedere dal contratto) — Destinatario: ${DENOMINAZIONE}, ${AZIENDA.sede}, ${AZIENDA.email}. Con la presente io/noi notifichiamo il recesso dal mio/nostro contratto di vendita dei seguenti beni: ____. Ordinato il / ricevuto il: ____. Nome del/dei consumatore/i: ____. Indirizzo: ____. Firma (solo se il modulo è inviato in versione cartacea): ____. Data: ____.`,
  ]},
]

export const condizioniTesto = (sito?: string) =>
  ["CONDIZIONI DI VENDITA", ...CONDIZIONI.map((s, i) => `\n${i + 1}. ${s.titolo}\n${s.paragrafi.join("\n")}`),
   ...(sito ? [`\nRecedere dal contratto qui: ${sito}/recesso`] : [])].join("\n")
