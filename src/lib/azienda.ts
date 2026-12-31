/**
 * Dati legali della cooperativa: unico punto da modificare.
 * I campi a null vanno compilati dalla visura camerale. Finché mancano quelli
 * obbligatori, il negozio resta in sola consultazione.
 */
type Azienda = {
  nome: string
  ragioneSociale: string | null
  partitaIva: string | null
  codiceFiscale: string | null
  rea: string | null
  registroImprese: string | null
  alboCooperative: string | null
  pec: string | null
  avvisoGaranzia: string | null
  sede: string
  email: string
  telefono: string
}

export const AZIENDA: Azienda = {
  nome: "Cooperativa Valgotra",
  ragioneSociale: null, // denominazione completa, es. "... Società Cooperativa"
  partitaIva: null,
  codiceFiscale: null,
  rea: null, // es. "PR-000000"
  registroImprese: null, // es. "Registro delle Imprese di Parma"
  alboCooperative: null, // numero di iscrizione all'Albo delle società cooperative
  pec: null,
  // Avviso armonizzato UE: salvare il PDF ufficiale in public/documenti e
  // scrivere qui "/documenti/avviso-garanzia-legale.pdf"
  avvisoGaranzia: null,
  sede: "Località Braiole 46, 43051 Albareto (PR), Italia",
  email: "coperativavalgotra54@gmail.com",
  telefono: "+39 328 270 5422",
}

/** Da aumentare a ogni modifica delle condizioni: viene salvata con ogni ordine. */
export const VERSIONE_CONDIZIONI = "2026-12-28"
export const DATA_AGGIORNAMENTO = "28 dicembre 2026"

export const AVVISO_GARANZIA_UFFICIALE =
  "https://www.mimit.gov.it/images/stories/documenti/Legal_guarantee_notice_ITN.pdf"

const OBBLIGATORI: [keyof Azienda, string][] = [
  ["ragioneSociale", "Ragione sociale completa"],
  ["partitaIva", "Partita IVA"],
  ["codiceFiscale", "Codice fiscale"],
  ["rea", "Numero REA"],
  ["registroImprese", "Ufficio del Registro delle Imprese"],
  ["alboCooperative", "Iscrizione all'Albo delle società cooperative"],
  ["pec", "PEC"],
  ["avvisoGaranzia", "Avviso armonizzato sulla garanzia legale"],
]

export const DATI_MANCANTI = OBBLIGATORI.filter(([k]) => !AZIENDA[k]).map(([, nome]) => nome)
export const NEGOZIO_ATTIVO = DATI_MANCANTI.length === 0
export const DENOMINAZIONE = AZIENDA.ragioneSociale ?? AZIENDA.nome
export const TEL_HREF = `tel:${AZIENDA.telefono.replace(/\s/g, "")}`
