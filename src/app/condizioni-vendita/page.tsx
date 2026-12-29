import type { Metadata } from "next"
import Link from "next/link"
import { PaginaLegale } from "@/components/layout/pagina-legale"
import { CONDIZIONI } from "@/lib/condizioni"

export const metadata: Metadata = { title: "Condizioni di vendita - Cooperativa Valgotra" }

export default function CondizioniPage() {
  return (
    <PaginaLegale titolo="Condizioni di vendita">
      {CONDIZIONI.map((s, i) => (
        <div key={s.titolo} className="space-y-3">
          <h2>{i + 1}. {s.titolo}</h2>
          {s.paragrafi.map((p) => <p key={p}>{p}</p>)}
        </div>
      ))}
      <p><Link href="/recesso">Recedere dal contratto qui</Link> · <Link href="/garanzia-legale">Garanzia legale</Link></p>
    </PaginaLegale>
  )
}
