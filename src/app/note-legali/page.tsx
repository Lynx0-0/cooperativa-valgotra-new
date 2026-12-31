import type { Metadata } from "next"
import { PaginaLegale } from "@/components/layout/pagina-legale"
import { AZIENDA, DENOMINAZIONE, TEL_HREF } from "@/lib/azienda"

export const metadata: Metadata = { title: "Note legali - Cooperativa Valgotra" }

export default function NoteLegaliPage() {
  const dati: [string, React.ReactNode][] = [
    ["Denominazione", DENOMINAZIONE],
    ["Sede legale", AZIENDA.sede],
    ["Partita IVA", AZIENDA.partitaIva],
    ["Codice fiscale", AZIENDA.codiceFiscale],
    ["Registro delle Imprese", AZIENDA.registroImprese],
    ["REA", AZIENDA.rea],
    ["Albo delle società cooperative", AZIENDA.alboCooperative],
    ["PEC", AZIENDA.pec],
    ["Email", <a key="e" href={`mailto:${AZIENDA.email}`}>{AZIENDA.email}</a>],
    ["Telefono", <a key="t" href={TEL_HREF}>{AZIENDA.telefono}</a>],
  ]
  return (
    <PaginaLegale titolo="Note legali">
      <p>Informazioni sul gestore del sito ai sensi dell&apos;art. 7 del D.Lgs. 70/2003 e dell&apos;art. 2250 del codice civile.</p>
      <dl className="divide-y border rounded-md">
        {dati.filter(([, v]) => v).map(([nome, valore]) => (
          <div key={nome} className="p-3 sm:grid sm:grid-cols-3 gap-4">
            <dt className="font-semibold text-gray-900">{nome}</dt>
            <dd className="sm:col-span-2 break-words">{valore}</dd>
          </div>
        ))}
      </dl>
      <h2>Contenuti</h2>
      <p>Testi, foto e logo appartengono alla cooperativa o sono usati con autorizzazione. Per riutilizzarli serve il nostro consenso scritto.</p>
      <h2>Segnalazioni e accessibilità</h2>
      <p>Se trovi un errore, un contenuto che ritieni illecito o una pagina difficile da usare, anche con tecnologie assistive, scrivici: ti rispondiamo e, se serve, ti forniamo le informazioni in un altro modo.</p>
    </PaginaLegale>
  )
}
