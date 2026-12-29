import Link from "next/link"
import { AZIENDA, DENOMINAZIONE, TEL_HREF } from "@/lib/azienda"

const COLLEGAMENTI = [["/", "Home"], ["/servizi", "Servizi"], ["/progetti", "Lavori"], ["/negozio", "Negozio"], ["/contatti", "Contatti"]]
const LEGALI = [
  ["/note-legali", "Note legali"],
  ["/privacy", "Informativa privacy"],
  ["/cookie", "Cookie policy"],
  ["/condizioni-vendita", "Condizioni di vendita"],
  ["/garanzia-legale", "Garanzia legale"],
]

function Elenco({ titolo, voci, children }: { titolo: string; voci: string[][]; children?: React.ReactNode }) {
  return (
    <nav aria-label={titolo}>
      <h2 className="font-bold uppercase mb-4">{titolo}</h2>
      <ul className="space-y-2">
        {voci.map(([href, nome]) => (
          <li key={href}><Link href={href} className="text-gray-300 hover:text-white">{nome}</Link></li>
        ))}
        {children}
      </ul>
    </nav>
  )
}

export default function Footer() {
  const registro = [
    AZIENDA.partitaIva && `P. IVA ${AZIENDA.partitaIva}`,
    AZIENDA.codiceFiscale && `C.F. ${AZIENDA.codiceFiscale}`,
    AZIENDA.rea && `REA ${AZIENDA.rea}`,
    AZIENDA.pec && `PEC ${AZIENDA.pec}`,
  ].filter(Boolean)
  return (
    <footer className="bg-gray-800 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <p className="font-bold text-xl mb-4">{AZIENDA.nome}</p>
            <p className="text-gray-300">Dal 1974 al servizio della comunità e del territorio.</p>
          </div>
          <Elenco titolo="Collegamenti rapidi" voci={COLLEGAMENTI} />
          <Elenco titolo="Informazioni legali" voci={LEGALI}>
            <li><Link href="/recesso" className="font-semibold text-white underline">Recedere dal contratto qui</Link></li>
          </Elenco>
          <div>
            <h2 className="font-bold uppercase mb-4">Contatti</h2>
            <address className="text-gray-300 not-italic space-y-2">
              <p>{AZIENDA.sede}</p>
              <p><a href={TEL_HREF} className="hover:text-white">{AZIENDA.telefono}</a></p>
              <p><a href={`mailto:${AZIENDA.email}`} className="hover:text-white break-all">{AZIENDA.email}</a></p>
            </address>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-sm text-gray-300 space-y-2">
          <p>{[DENOMINAZIONE, ...registro].join(" · ")}</p>
          <p><Link href="/admin/login" className="hover:text-white">Area riservata</Link></p>
        </div>
      </div>
    </footer>
  )
}
