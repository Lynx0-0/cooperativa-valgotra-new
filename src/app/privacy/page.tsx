import type { Metadata } from "next"
import Link from "next/link"
import { PaginaLegale } from "@/components/layout/pagina-legale"
import { AZIENDA, DENOMINAZIONE, TEL_HREF } from "@/lib/azienda"

export const metadata: Metadata = { title: "Informativa privacy - Cooperativa Valgotra" }

const TRATTAMENTI = [
  { cosa: "Modulo contatti", dati: "nome, email, messaggio; telefono e oggetto se li indichi", base: "rispondere alla tua richiesta, anche prima di un contratto (art. 6.1.b GDPR)", tempo: "12 mesi" },
  { cosa: "Prenotazione chiamate", dati: "nome, cognome, telefono, data e ora; email e note se le indichi", base: "richiamarti come hai chiesto (art. 6.1.b GDPR)", tempo: "6 mesi dalla data della chiamata" },
  { cosa: "Ordini", dati: "nome, cognome, telefono, email, prodotti acquistati, note", base: "eseguire il contratto e rispettare gli obblighi fiscali e contabili (art. 6.1.b e 6.1.c GDPR)", tempo: "10 anni (art. 2220 del codice civile)" },
  { cosa: "Recessi", dati: "nome, email, numero d'ordine, note, data e ora di invio", base: "adempiere agli obblighi del Codice del consumo (art. 6.1.c GDPR)", tempo: "10 anni" },
  { cosa: "Dati tecnici", dati: "indirizzo IP, pagina richiesta, data e ora nei registri del server", base: "legittimo interesse alla sicurezza del sito (art. 6.1.f GDPR)", tempo: "massimo 14 giorni sul nostro server e per i tempi tecnici del servizio su Vercel, salvo accertamento di reati" },
]

export default function PrivacyPage() {
  return (
    <PaginaLegale titolo="Informativa privacy">
      <p>Questa informativa spiega come trattiamo i dati di chi usa questo sito, ai sensi dell&apos;art. 13 del Regolamento (UE) 2016/679 (GDPR) e del D.Lgs. 196/2003.</p>

      <h2>Titolare del trattamento</h2>
      <p>
        {DENOMINAZIONE}, {AZIENDA.sede}. Email: <a href={`mailto:${AZIENDA.email}`}>{AZIENDA.email}</a>, telefono:{" "}
        <a href={TEL_HREF}>{AZIENDA.telefono}</a>{AZIENDA.pec && <>, PEC: {AZIENDA.pec}</>}.
      </p>

      <h2>Quali dati, perché e per quanto tempo</h2>
      {TRATTAMENTI.map((t) => (
        <div key={t.cosa} className="border rounded-md p-4">
          <h3 className="font-bold text-gray-900">{t.cosa}</h3>
          <p><strong>Dati:</strong> {t.dati}.</p>
          <p><strong>Perché:</strong> {t.base}.</p>
          <p><strong>Conservazione:</strong> {t.tempo}.</p>
        </div>
      ))}
      <p>
        I campi con l&apos;asterisco sono necessari: senza, non possiamo rispondere o evadere l&apos;ordine. Gli altri sono facoltativi.
        Le copie di sicurezza vengono sovrascritte entro 30 giorni. Non inserire nei moduli dati sulla salute o altri dati particolari.
      </p>

      <h2>Chi può vedere i dati</h2>
      <p>
        L&apos;archivio dei dati (messaggi, prenotazioni, ordini e recessi) è su un server gestito direttamente da noi in Italia, accessibile solo al personale autorizzato.
        Possono essere comunicati, per quanto necessario, al consulente fiscale e alle autorità nei casi previsti dalla legge. Non li vendiamo e non li usiamo per pubblicità.
      </p>
      <p>
        Le pagine del sito sono ospitate da Vercel Inc. (Stati Uniti), che agisce per nostro conto. Vercel tratta i dati tecnici della navigazione e,
        per il solo tempo dell&apos;invio, i dati di ordini e recessi, che elaboriamo in un centro dati in Germania. Il trasferimento negli Stati Uniti si basa
        sulla decisione di adeguatezza EU-U.S. Data Privacy Framework.
      </p>
      <p>
        Per le email usiamo Gmail, fornito da Google. Google può trattare i dati anche negli Stati Uniti, sulla base della decisione di adeguatezza
        EU-U.S. Data Privacy Framework o delle clausole contrattuali standard.
      </p>
      <p>Non prendiamo decisioni automatizzate e non facciamo profilazione.</p>

      <h2>I tuoi diritti</h2>
      <p>
        Puoi chiedere accesso, rettifica, cancellazione, limitazione e portabilità dei tuoi dati, e opporti ai trattamenti basati sul legittimo
        interesse (artt. 15-22 GDPR). Scrivi a <a href={`mailto:${AZIENDA.email}`}>{AZIENDA.email}</a>: rispondiamo entro un mese.
      </p>
      <p>
        Se ritieni che i tuoi dati siano trattati in modo scorretto puoi presentare reclamo al{" "}
        <a href="https://www.garanteprivacy.it" rel="noopener noreferrer">Garante per la protezione dei dati personali</a>.
      </p>

      <h2>Cookie</h2>
      <p>Il sito non usa cookie di profilazione o statistici. I dettagli sono nella <Link href="/cookie">cookie policy</Link>.</p>
    </PaginaLegale>
  )
}
