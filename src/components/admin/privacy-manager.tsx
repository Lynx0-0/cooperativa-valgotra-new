"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"
import { scaricaTesto } from "@/lib/scarica"

type Dati = Record<"messaggi" | "chiamate" | "ordini" | "recessi", unknown[]>

export default function PrivacyManager() {
  const [email, setEmail] = useState("")
  const [dati, setDati] = useState<Dati | null>(null)
  const [conferma, setConferma] = useState(false)

  const cerca = async (e: React.FormEvent) => {
    e.preventDefault()
    setConferma(false)
    const { data, error } = await supabase.rpc("privacy_esporta", { p_email: email })
    if (error) return void toast.error("Ricerca non riuscita")
    setDati(data as Dati)
  }

  const cancella = async () => {
    const { data, error } = await supabase.rpc("privacy_cancella", { p_email: email })
    if (error) return void toast.error("Cancellazione non riuscita")
    toast.success(`Eliminati ${data.messaggi} messaggi e ${data.chiamate} prenotazioni`)
    setDati((d) => d && { ...d, messaggi: [], chiamate: [] })
    setConferma(false)
  }

  return (
    <div className="space-y-6 max-w-xl">
      <form onSubmit={cerca} className="space-y-2">
        <Label htmlFor="privacy-email">Email della persona</Label>
        <div className="flex gap-2">
          <Input id="privacy-email" type="email" required value={email}
            onChange={(e) => { setEmail(e.target.value); setDati(null) }} />
          <Button type="submit">Cerca</Button>
        </div>
      </form>
      {dati && (
        <div className="space-y-4" role="status">
          <p>
            Trovati: {dati.messaggi.length} messaggi, {dati.chiamate.length} prenotazioni,{" "}
            {dati.ordini.length} ordini, {dati.recessi.length} recessi.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => scaricaTesto("dati-personali.json", JSON.stringify(dati, null, 2), "application/json")}>
              Esporta i dati
            </Button>
            {conferma ? (
              <>
                <Button variant="destructive" onClick={cancella}>Elimina definitivamente</Button>
                <Button variant="outline" onClick={() => setConferma(false)}>Annulla</Button>
              </>
            ) : (
              <Button variant="outline" disabled={!dati.messaggi.length && !dati.chiamate.length} onClick={() => setConferma(true)}>
                Elimina messaggi e prenotazioni
              </Button>
            )}
          </div>
        </div>
      )}
      <p className="text-sm text-gray-600">
        Verifica l&apos;identità di chi fa la richiesta e rispondi entro un mese. Ordini e recessi non vengono
        eliminati perché vanno conservati per obbligo di legge. Le prenotazioni senza email si cercano dalla scheda Prenotazioni.
      </p>
    </div>
  )
}
