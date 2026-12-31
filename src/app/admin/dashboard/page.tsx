"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { 
  CalendarIcon, 
  MessageSquare, 
  Package, 
  Briefcase, 
  LogOut,
  ShoppingCart,
  Undo2,
  ShieldCheck
} from "lucide-react"

import BookingManager from "@/components/admin/booking-manager"
import MessageManager from "@/components/admin/message-manager"
import ProductManager from "@/components/admin/product-manager"
import ProjectManager from "@/components/admin/project-manager"
import OrderManager from "@/components/admin/order-manager"
import WithdrawalManager from "@/components/admin/withdrawal-manager"
import PrivacyManager from "@/components/admin/privacy-manager"
import { supabase } from "@/lib/supabase"
import { DATI_MANCANTI } from "@/lib/azienda"

export default function AdminDashboardPage() {
  const handleLogout = async () => {
    await supabase.auth.signOut({ scope: "local" })
    toast.success("Logout effettuato con successo")
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-green-700">Amministrazione Cooperativa Valgotra</h1>
          <Button 
            variant="outline" 
            onClick={handleLogout}
            className="flex items-center gap-2"
          >
            <LogOut size={16} />
            Logout
          </Button>
        </div>
      </header>
      
      {/* Main content */}
      <div className="container py-8">
        {DATI_MANCANTI.length > 0 && (
          <div className="mb-6 rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-900">
            <p className="font-bold">Ordini online disattivati: mancano dati obbligatori</p>
            <p className="text-sm mt-1">{DATI_MANCANTI.join(", ")}. Vanno inseriti nel file src/lib/azienda.ts.</p>
          </div>
        )}
        <Tabs defaultValue="bookings" className="w-full">
          <TabsList className="flex flex-wrap h-auto w-full mb-8">
            <TabsTrigger value="bookings" className="flex items-center gap-2">
              <CalendarIcon size={16} />
              <span>Prenotazioni</span>
            </TabsTrigger>
            <TabsTrigger value="messages" className="flex items-center gap-2">
              <MessageSquare size={16} />
              <span>Messaggi</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingCart size={16} />
              <span>Ordini</span>
            </TabsTrigger>
            <TabsTrigger value="withdrawals" className="flex items-center gap-2">
              <Undo2 size={16} />
              <span>Recessi</span>
            </TabsTrigger>
            <TabsTrigger value="products" className="flex items-center gap-2">
              <Package size={16} />
              <span>Prodotti</span>
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex items-center gap-2">
              <Briefcase size={16} />
              <span>Portfolio</span>
            </TabsTrigger>
            <TabsTrigger value="privacy" className="flex items-center gap-2">
              <ShieldCheck size={16} />
              <span>Privacy</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="bookings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Gestione Prenotazioni Chiamate</CardTitle>
                <CardDescription>
                  Visualizza e gestisci le prenotazioni delle chiamate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BookingManager />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="messages" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Gestione Messaggi</CardTitle>
                <CardDescription>
                  Visualizza e gestisci i messaggi di contatto
                </CardDescription>
              </CardHeader>
              <CardContent>
                <MessageManager />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Gestione Ordini</CardTitle>
                <CardDescription>
                  Visualizza e gestisci gli ordini del negozio
                </CardDescription>
              </CardHeader>
              <CardContent>
                <OrderManager />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="products" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Gestione Prodotti</CardTitle>
                <CardDescription>
                  Aggiungi, modifica o rimuovi prodotti dal negozio
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProductManager />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="projects" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Gestione Portfolio</CardTitle>
                <CardDescription>
                  Aggiungi, modifica o rimuovi i lavori completati
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProjectManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="withdrawals" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recessi</CardTitle>
                <CardDescription>Dichiarazioni di recesso ricevute: rimborso entro 14 giorni</CardDescription>
              </CardHeader>
              <CardContent>
                <WithdrawalManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="privacy" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Richieste Privacy</CardTitle>
                <CardDescription>Esporta o elimina i dati di una persona che lo richiede</CardDescription>
              </CardHeader>
              <CardContent>
                <PrivacyManager />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}