import { supabase } from './supabase';

// Le date vuote dei moduli diventano null
const conDataValida = <T extends Partial<Project>>(p: T) =>
  ({ ...p, ...('completion_date' in p && { completion_date: p.completion_date || null }) });

// Definizione tipi
export type CallBooking = {
  id?: string;
  name: string;
  surname: string;
  phone: string;
  email?: string;
  date: string;
  time_slot: string;
  notes?: string;
  status?: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at?: string;
};

export type ContactMessage = {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  read?: boolean;
  archived?: boolean;
  created_at?: string;
};

export type Product = {
  id?: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category?: string;
  in_stock: boolean;
  featured?: boolean;
  product_code?: string;
  manufacturer?: string;
  manufacturer_contact?: string;
  safety_info?: string;
  unit_price_text?: string;
  created_at?: string;
};

export type OrderItem = {
  product_id: string;
  product_name: string;
  quantity: number;
  price: number;
};

export type Withdrawal = {
  id: string;
  order_id: string | null;
  order_number: string;
  name: string;
  email: string;
  notes: string | null;
  handled: boolean;
  created_at: string;
};

export type Order = {
  id?: string;
  number?: number;
  customer: {
    name: string;
    surname: string;
    phone: string;
    email?: string;
    notes?: string;
  };
  items: OrderItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
};

export type Project = {
  id?: string;
  title: string;
  description: string;
  image_url?: string;
  gallery_images?: string[]; // Aggiungi questo campo
  client?: string;
  category?: string;
  completion_date?: string;
  featured?: boolean;
  created_at?: string;
};

// IMPORTANTE: Mantiene il nome della tabella 'calls' come nella versione vecchia
// anziché 'call_bookings' della nuova versione

// Funzione per ottenere le prenotazioni
export async function getAllBookings(): Promise<CallBooking[]> {
  try {
    const { data, error } = await supabase
      .from('calls') // ATTENZIONE: Usa 'calls' come nella versione originale
      .select('*')
      .order('date', { ascending: true })
      .order('time_slot', { ascending: true });
    
    if (error) {
      console.error('Errore nel recupero delle prenotazioni:', error);
      throw error;
    }
    
    return data || [];
  } catch (error) {
    console.error('Errore dettagliato:', error);
    return [];
  }
}

// Aggiorna lo stato di una prenotazione
export async function updateBookingStatus(id: string, status: string) {
  try {
    const { data, error } = await supabase
      .from('calls') // ATTENZIONE: Usa 'calls' come nella versione originale
      .update({ status })
      .eq('id', id)
      .select();
    
    if (error) {
      console.error('Errore nell\'aggiornamento dello stato della prenotazione:', error);
      throw error;
    }
    
    return data;
  } catch (error) {
    console.error('Errore nell\'aggiornamento dello stato:', error);
    throw error;
  }
}

// Prenotazione chiamata
export async function saveCallBooking(booking: Omit<CallBooking, 'id' | 'created_at' | 'status'>) {
  const { error } = await supabase.rpc('prenota_chiamata', {
    p_name: booking.name,
    p_surname: booking.surname,
    p_phone: booking.phone,
    p_date: booking.date,
    p_time_slot: booking.time_slot,
    p_email: booking.email || null,
    p_notes: booking.notes || null,
  });
  if (error) throw error;
}

// Fasce orarie occupate per una data
export async function getBookedTimeSlots(date: string): Promise<string[]> {
  const { data, error } = await supabase.rpc('fasce_occupate', { giorno: date });
  if (error) throw error;
  return data || [];
}

// Messaggi di contatto
export async function getAllContactMessages(): Promise<ContactMessage[]> {
  try {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Errore nel recupero dei messaggi:', error);
      throw error;
    }
    
    return data || [];
  } catch (error) {
    console.error('Errore nel recupero dei messaggi:', error);
    return [];
  }
}

// Salva un messaggio di contatto
export async function saveContactMessage(message: Pick<ContactMessage, 'name' | 'email' | 'phone' | 'subject' | 'message'>) {
  const { error } = await supabase.rpc('invia_messaggio', {
    p_name: message.name,
    p_email: message.email,
    p_message: message.message,
    p_phone: message.phone || null,
    p_subject: message.subject || null,
  });
  if (error) throw error;
}

export async function markMessageAsRead(id: string, read: boolean = true) {
  try {
    const { data, error } = await supabase
      .from('contact_messages')
      .update({ read })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Errore nell\'aggiornamento del messaggio:', error);
    throw error;
  }
}

export async function archiveMessage(id: string, archived: boolean = true) {
  try {
    const { data, error } = await supabase
      .from('contact_messages')
      .update({ archived })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Errore nell\'archiviazione del messaggio:', error);
    throw error;
  }
}

// Prodotti
export async function getAllProducts(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('name', { ascending: true });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Errore nel recupero dei prodotti:', error);
    return [];
  }
}

export async function saveProduct(product: Product) {
  try {
    const { data, error } = await supabase
      .from('products')
      .insert([product])
      .select();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Errore nel salvataggio del prodotto:', error);
    throw error;
  }
}

export async function updateProduct(id: string, product: Partial<Product>) {
  try {
    const { data, error } = await supabase
      .from('products')
      .update(product)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Errore nell\'aggiornamento del prodotto:', error);
    throw error;
  }
}

export async function deleteProduct(id: string) {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Errore nell\'eliminazione del prodotto:', error);
    throw error;
  }
}

// Ordini
export async function getAllOrders(): Promise<Order[]> {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Errore nel recupero degli ordini:', error);
    return [];
  }
}

// Recessi
export async function getAllWithdrawals(): Promise<Withdrawal[]> {
  const { data, error } = await supabase
    .from('withdrawals')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function setWithdrawalHandled(id: string, handled: boolean) {
  const { error } = await supabase.from('withdrawals').update({ handled }).eq('id', id);
  if (error) throw error;
}

export async function updateOrderStatus(
  id: string, 
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
) {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Errore nell'aggiornamento dello stato dell'ordine:", error);
    throw error;
  }
}

// Progetti
export async function getAllProjects(): Promise<Project[]> {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Errore nel recupero dei progetti:', error);
    return [];
  }
}

export async function saveProject(project: Project) {
  try {
    const { data, error } = await supabase
      .from('projects')
      .insert([conDataValida(project)])
      .select();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Errore nel salvataggio del progetto:', error);
    throw error;
  }
}

export async function updateProject(id: string, project: Partial<Project>) {
  try {
    // Assicuriamoci che gallery_images sia un array se presente
    if (project.gallery_images && !Array.isArray(project.gallery_images)) {
      project.gallery_images = [];
      console.warn('gallery_images non è un array, convertito in array vuoto');
    }
    
    const { data, error } = await supabase
      .from('projects')
      .update(conDataValida(project))
      .eq('id', id)
      .select();
    
    if (error) {
      console.error('Errore Supabase:', error);
      throw error;
    }
    
    return data;
  } catch (error) {
    // Mostriamo dettagli completi dell'errore
    console.error('Errore dettagliato nell\'aggiornamento del progetto:', error);
    
    // Riformattiamo l'errore per garantire che contenga informazioni utili
    const formattedError = {
      message: error instanceof Error ? error.message : 'Errore sconosciuto',
      details: error
    };
    
    throw formattedError;
  }
}

export async function deleteProject(id: string) {
  try {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Errore nell\'eliminazione del progetto:', error);
    throw error;
  }
}