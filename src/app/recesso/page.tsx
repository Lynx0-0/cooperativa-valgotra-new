"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { DENOMINAZIONE } from "@/lib/azienda"
import { scaricaTesto } from "@/lib/scarica"

const VUOTO = { nome: "", ordine: "", email: "", note: "" }

export default function RecessoPage() {
  const [dati, setDati] = useState(VUOTO)
  const [fase, setFase] = useState<"modulo" | "conferma" | "inviato">("modulo")
  const [invio, setInvio] = useState(false)
  const [errore, setErrore] = useState("")
  const [esito, setEsito] = useState({ ricevuta: "", emailInviata: false })

  const cambia = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setDati((d) => ({ ...d, [e.target.name]: e.target.value }))

  const conferma = async () => {
    setInvio(true)
    setErrore("")
    try {
      const r = await fetch("/api/recesso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dati),
      })
      const corpo = await r.json()
      if (!r.ok) throw new Error(corpo.errore)
      setEsito(corpo)
      setFase("inviato")
    } catch (e) {
      const messaggio = e instanceof Error && e.message ? e.message : "Invio non riuscito"
      setErrore(`${messaggio}. Se il problema continua, scrivici via email: il recesso è valido anche così.`)
    } finally {
      setInvio(false)
    }
  }

  return (
    <>
      <section className="bg-green-700 text-white py-12">
        <div className="container text-center">
          <h1 className="text-3xl md:text-4xl font-bold">Recedere dal contratto</h1>
          <p className="mt-3">Per gli acquisti fatti sul sito hai 14 giorni dal ritiro, senza dare motivazioni.</p>
        </div>
      </section>
      <section className="py-12">
        <div className="container">
          <div className="max-w-xl mx-auto space-y-6">
            {fase === "modulo" && (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setFase("conferma") }}>
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome e cognome *</Label>
                  <Input id="nome" name="nome" autoComplete="name" required maxLength={200} value={dati.nome} onChange={cambia} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ordine">Numero d&apos;ordine *</Label>
                  <Input id="ordine" name="ordine" required maxLength={50} value={dati.ordine} onChange={cambia} aria-describedby="aiuto-ordine" />
                  <p id="aiuto-ordine" className="text-sm text-gray-600">Lo trovi nell&apos;email di conferma.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email per ricevere la conferma *</Label>
                  <Input id="email" name="email" type="email" autoComplete="email" required maxLength={254} value={dati.email} onChange={cambia} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="note">Note (facoltative)</Label>
                  <Textarea id="note" name="note" rows={3} maxLength={2000} value={dati.note} onChange={cambia} placeholder="Ad esempio, se vuoi restituire solo alcuni prodotti" />
                </div>
                <p className="text-sm text-gray-600">
                  Usiamo questi dati per gestire il recesso: leggi l&apos;<Link href="/privacy" className="text-green-700 underline">informativa privacy</Link>.
                </p>
                <Button type="submit" className="bg-green-700 hover:bg-green-800">Continua</Button>
              </form>
            )}

            {fase === "conferma" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold">Controlla e conferma</h2>
                <p className="border rounded-md p-4 bg-gray-50">
                  Io sottoscritto/a <strong>{dati.nome}</strong> comunico a {DENOMINAZIONE} il recesso dal contratto di vendita relativo
                  all&apos;ordine n. <strong>{dati.ordine}</strong>.
                  {dati.note && <span className="block mt-2">Note: {dati.note}</span>}
                  <span className="block mt-2">Conferma da inviare a: {dati.email}</span>
                </p>
                {errore && <p role="alert" className="bg-red-50 text-red-800 p-3 rounded-md">{errore}</p>}
                <div className="flex gap-3">
                  <Button onClick={conferma} disabled={invio} className="bg-green-700 hover:bg-green-800">
                    {invio ? "Invio in corso..." : "Conferma recesso"}
                  </Button>
                  <Button variant="outline" onClick={() => setFase("modulo")} disabled={invio}>Modifica</Button>
                </div>
              </div>
            )}

            {fase === "inviato" && (
              <div className="space-y-4" role="status">
                <h2 className="text-xl font-bold">Recesso ricevuto</h2>
                <p>
                  {esito.emailInviata
                    ? `Abbiamo inviato la ricevuta a ${dati.email}.`
                    : "La dichiarazione è registrata, ma non siamo riusciti a inviare l'email: scarica e conserva la ricevuta."}
                </p>
                <pre className="whitespace-pre-wrap text-sm border rounded-md p-4 bg-gray-50 font-sans">{esito.ricevuta}</pre>
                <Button onClick={() => scaricaTesto("ricevuta-recesso.txt", esito.ricevuta)}>Scarica la ricevuta</Button>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
