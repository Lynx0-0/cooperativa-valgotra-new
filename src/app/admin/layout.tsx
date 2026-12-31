"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

/** Mostra le pagine admin solo dopo il login. I dati sono protetti dai permessi del database. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const isLogin = usePathname() === "/admin/login"
  const [autorizzato, setAutorizzato] = useState(false)

  useEffect(() => {
    if (isLogin) return
    let attivo = true
    const verifica = async () => {
      const { data } = await supabase.rpc("sono_admin")
      if (!attivo) return
      setAutorizzato(data === true)
      if (data !== true) router.replace("/admin/login")
    }
    verifica()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === "SIGNED_OUT") {
        setAutorizzato(false)
        router.replace("/admin/login")
      }
    })
    return () => {
      attivo = false
      subscription.unsubscribe()
    }
  }, [isLogin, router])

  if (isLogin || autorizzato) return <>{children}</>
  return <p role="status" className="py-24 text-center text-gray-600">Verifica dell&apos;accesso...</p>
}
