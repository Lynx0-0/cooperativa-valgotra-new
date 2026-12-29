# Conformità legale: cosa fa il sito e cosa resta da fare

Aggiornato al 28 dicembre 2026. È un lavoro tecnico, non un parere legale: prima di attivare il negozio
fai rileggere i testi a un avvocato o alla tua associazione di categoria.

## Già nel sito

| Norma | Come è applicata |
|---|---|
| GDPR, art. 13 | Informativa con finalità, basi giuridiche, tempi e destinatari reali; avviso breve in ogni modulo |
| GDPR, artt. 5 e 32 | Dati leggibili solo dagli admin (permessi nel database), cancellazione automatica, backup |
| GDPR, artt. 15-20 | Scheda "Privacy" in amministrazione per esportare o eliminare i dati di una persona |
| Cookie (art. 122 Codice privacy) | Solo strumenti tecnici, nessuna terza parte: banner non necessario |
| D.Lgs. 70/2003 art. 7, art. 2250 c.c. | Pagina Note legali e footer |
| Codice del consumo, artt. 49-51 | Condizioni, riepilogo, pulsante "Ordina con obbligo di pagamento", conferma via email |
| Codice del consumo, art. 54-bis | "Recedere dal contratto qui" in ogni pagina, "Conferma recesso", ricevuta con data e ora |
| Garanzia legale (anche D.Lgs. 176/2026) | Pagina dedicata, con proroga di 12 mesi dopo la riparazione |
| Dichiarazioni ambientali (D.Lgs. 30/2026) | Tolte le espressioni generiche ("Prodotti Ecologici", "sostenibilità") |
| Sicurezza prodotti (Reg. UE 2023/988) | Campi per fabbricante, codice e avvertenze |

## Da fare prima di pubblicare

- [ ] Compilare `src/lib/azienda.ts` con i dati della visura. Finché mancano, gli ordini restano chiusi.
- [ ] Scaricare l'avviso armonizzato dal sito del MIMIT in `public/documenti/` e indicarlo nello stesso file.
- [ ] Confermare che siano vere le condizioni scritte: ritiro in sede, pagamento al ritiro, entro 30 giorni.
- [ ] Compilare fabbricante, codice e avvertenze di ogni prodotto.
- [ ] Prodotti "Materiali Riciclati": indicare la percentuale e conservare la prova.
- [ ] Vercel: usare un piano adatto all'uso commerciale (quello Hobby non lo consente) e accettare il DPA.
- [ ] Attivare backup, rotazione dei registri e HTTPS (`deploy/pi5/README.md`).
- [ ] Per le foto dei lavori con persone, targhe o clienti riconoscibili: avere il consenso scritto.

## Da fare in cooperativa

- [ ] Registro dei trattamenti (art. 30 GDPR), con Vercel tra i responsabili, e istruzioni scritte a chi accede ai dati.
- [ ] Verificare il contratto con Google: un account Gmail gratuito non prevede la nomina a responsabile (art. 28).
      Meglio una casella professionale, possibilmente con fornitore europeo; poi aggiornare l'informativa.
- [ ] Procedura per le violazioni di dati: notifica al Garante entro 72 ore, se dovuta (art. 33).
- [ ] Vendita online: comunicazione SUAP e codice ATECO, da verificare con il commercialista.
- [ ] Contributi pubblici da 10.000 euro in su: pubblicazione sul sito o in nota integrativa (L. 124/2017).
- [ ] Telecamere, allarmi e impianti: verificare l'abilitazione DM 37/2008 prima di pubblicizzarli.
- [ ] Accessibilità (D.Lgs. 82/2022): le microimprese di servizi sono esentate; sopra 10 addetti o 2 milioni di euro serve una verifica completa.
