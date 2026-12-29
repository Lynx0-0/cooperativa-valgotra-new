"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Withdrawal, getAllWithdrawals, setWithdrawalHandled } from "@/lib/db"

export default function WithdrawalManager() {
  const [recessi, setRecessi] = useState<Withdrawal[] | null>(null)

  useEffect(() => {
    getAllWithdrawals().then(setRecessi).catch(() => {
      setRecessi([])
      toast.error("Impossibile caricare i recessi")
    })
  }, [])

  const segna = async (r: Withdrawal) => {
    try {
      await setWithdrawalHandled(r.id, !r.handled)
      setRecessi((prev) => prev?.map((x) => (x.id === r.id ? { ...x, handled: !r.handled } : x)) ?? null)
    } catch {
      toast.error("Impossibile aggiornare il recesso")
    }
  }

  if (!recessi) return <p role="status">Caricamento...</p>
  if (recessi.length === 0) return <p className="text-gray-600">Nessun recesso ricevuto.</p>
  return (
    <ul className="space-y-4">
      {recessi.map((r) => (
        <li key={r.id} className="border rounded-md p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-medium">Ordine n. {r.order_number} — {r.name}</p>
            <p className="text-sm text-gray-600">{r.email} · {new Date(r.created_at).toLocaleString("it-IT")}</p>
            {r.notes && <p className="text-sm mt-1">{r.notes}</p>}
            {!r.order_id && <p className="text-sm text-amber-800 mt-1">Numero d&apos;ordine ed email non corrispondono a un ordine: da verificare.</p>}
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={r.handled ? "secondary" : "destructive"}>{r.handled ? "Gestito" : "Da gestire"}</Badge>
            <Button variant="outline" size="sm" onClick={() => segna(r)}>{r.handled ? "Riapri" : "Segna gestito"}</Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
