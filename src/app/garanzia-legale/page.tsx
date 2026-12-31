import type { Metadata } from "next"
import { PaginaLegale } from "@/components/layout/pagina-legale"
import { AVVISO_GARANZIA_UFFICIALE, AZIENDA } from "@/lib/azienda"
import { CONDIZIONI } from "@/lib/condizioni"

export const metadata: Metadata = { title: "Garanzia legale - Cooperativa Valgotra" }

export default function GaranziaPage() {
  const garanzia = CONDIZIONI.find((s) => s.titolo.startsWith("Garanzia"))!
  return (
    <PaginaLegale titolo="Garanzia legale di conformità">
      {garanzia.paragrafi.map((p) => <p key={p}>{p}</p>)}
      <h2>Avviso armonizzato dell&apos;Unione europea</h2>
      {AZIENDA.avvisoGaranzia ? (
        <>
          <object data={AZIENDA.avvisoGaranzia} type="application/pdf" className="w-full h-[80vh] border" aria-label="Avviso armonizzato sulla garanzia legale" />
          <p><a href={AZIENDA.avvisoGaranzia}>Apri l&apos;avviso in PDF</a></p>
        </>
      ) : (
        <p><a href={AVVISO_GARANZIA_UFFICIALE} rel="noopener noreferrer">Avviso ufficiale sul sito del Ministero delle Imprese e del Made in Italy (PDF)</a></p>
      )}
    </PaginaLegale>
  )
}
