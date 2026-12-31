import type { Metadata } from "next"
import { PaginaLegale } from "@/components/layout/pagina-legale"

export const metadata: Metadata = { title: "Cookie policy - Cooperativa Valgotra" }

export default function CookiePage() {
  return (
    <PaginaLegale titolo="Cookie policy">
      <p>
        Questo sito <strong>non usa cookie di profilazione, pubblicitari o statistici</strong> e non carica font, mappe, video o altri contenuti da
        servizi di terze parti. Per questo non trovi un banner di consenso: per gli strumenti solo tecnici basta questa informativa
        (art. 122 del D.Lgs. 196/2003 e Linee guida del Garante del 10 giugno 2021).
      </p>
      <h2>Strumenti tecnici usati</h2>
      <ul>
        <li><strong>Sessione dell&apos;area riservata</strong>: una voce nella memoria locale del browser che mantiene l&apos;accesso degli amministratori. Viene creata solo dopo il login ed eliminata con il logout. I visitatori non la ricevono.</li>
        <li><strong>Cookie del nostro archivio immagini</strong>: alcune foto provengono dal nostro server Nextcloud, che può impostare cookie tecnici di sessione, eliminati alla chiusura del browser. Non servono a tracciarti.</li>
      </ul>
      <p>Il carrello resta solo nella pagina aperta e si svuota quando la chiudi.</p>
      <h2>Come eliminarli</h2>
      <p>Puoi cancellare o bloccare questi dati dalle impostazioni del browser. Il sito pubblico continua a funzionare.</p>
    </PaginaLegale>
  )
}
