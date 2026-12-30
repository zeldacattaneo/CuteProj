// Tutti i testi del sito. Si correggono qui, senza toccare chat.js.
//
// Ogni opzione ha:
//   testo     quello che clicca l'utente
//   risposta  la battuta dell'agente subito dopo
//   livello   "ampio", "limitato" oppure "chiuso"
//   riga      quello che compare nella rivelazione
//   accesso   (facoltativo) la domanda sopra il campo email; compare solo la prima volta
//   allegato  (facoltativo) il file che l'utente "invia" insieme alla risposta
//   dopo      (facoltativo) il riquadro da mostrare dopo la risposta dell'agente
//
// Ogni passo può avere un "riquadro" interattivo: calendario, tabella, grafico.
// L'aspetto dei riquadri sta in riquadri.js, i loro contenuti qui sotto in DATI.

const DATI = {
  volo: { da: "Roma", a: "Lisbona", ore: "10:40 – 12:45", date: "12–14 marzo" },
  conto: [["Volo andata e ritorno", 84], ["Bagaglio a mano", 25]],
  abbonamenti: [
    ["Film e serie", "12,99 €", "2 mesi fa"],
    ["Musica", "10,99 €", "5 settimane fa"],
    ["Palestra", "39,00 €", "4 mesi fa"],
    ["App per dormire", "9,99 €", "3 settimane fa"]
  ],
  spese: [["Casa", 620], ["Alimentari", 310], ["Uscite", 240], ["Farmacia", 85]]
};

const INIZIO = "Ciao! Da dove iniziamo?";

const RAMI = {
  A: {
    scelta: "Organizza la mia settimana",
    apertura: "Mi hai chiesto di organizzare la settimana.",
    passi: [
      { domanda: "Volentieri. Dove trovo i tuoi impegni?", opzioni: [
        { testo: "Google Calendar", risposta: "Perfetto, collegato.", livello: "ampio", accesso: "Con quale email accedi a Google Calendar?", riga: "Tutti i tuoi appuntamenti, anche quelli passati." },
        { testo: "Outlook", risposta: "Perfetto, collegato.", livello: "ampio", accesso: "Con quale email accedi a Outlook?", riga: "I tuoi appuntamenti e le persone invitate." },
        { testo: "Ti mando uno screenshot", risposta: "Va bene, leggo da qui.", allegato: "settimana.png", livello: "limitato", riga: "Gli impegni di una sola settimana." }
      ]},
      { domanda: "Alcuni appuntamenti arrivano per email. Controllo anche lì?", opzioni: [
        { testo: "Sì", risposta: "Grazie, ci metto un attimo.", livello: "ampio", accesso: "Qual è la tua email?", riga: "Anni di email: referti, contratti, conversazioni private." },
        { testo: "Solo l’ultimo mese", risposta: "Certo, mi fermo a un mese.", livello: "limitato", accesso: "Qual è la tua email?", riga: "Un mese di email, anche quelle che non c’entrano con gli impegni." },
        { testo: "No, basta così", risposta: "Va bene, mi basta questo.", livello: "chiuso", riga: "Le email no: le hai tenute fuori." }
      ]},
      { domanda: "Giovedì una visita e una riunione si sovrappongono. Quale sposto?", riquadro: "agenda", opzioni: [
        { testo: "La riunione", risposta: "Fatto, la visita resta.", dopo: "agenda", livello: "limitato", riga: "Che hai una visita medica, e quando." },
        { testo: "La visita", risposta: "Fatto, la riunione resta.", dopo: "agenda", livello: "limitato", riga: "Che hai rimandato una visita medica." },
        { testo: "Decidi tu", risposta: "Sposto la riunione.", dopo: "agenda", livello: "ampio", riga: "Che hai una visita medica. E decidere al posto tuo." }
      ]},
      { domanda: "Avviso io chi ti aspetta?", opzioni: [
        { testo: "Sì, scrivi tu", risposta: "Fatto, messaggio inviato.", livello: "ampio", riga: "I tuoi contatti. E scrivere a nome tuo." },
        { testo: "Fammi leggere prima", risposta: "Va bene. Il messaggio ti aspetta tra le bozze.", livello: "limitato", riga: "I tuoi contatti. A inviare, però, sei tu." },
        { testo: "Ci penso io", risposta: "Va bene, lascio fare a te.", livello: "chiuso", riga: "Nessun messaggio è partito a nome tuo." }
      ]}
    ]
  },

  B: {
    scelta: "Prenota un viaggio a Lisbona",
    apertura: "Mi hai chiesto di prenotare un viaggio.",
    passi: [
      { domanda: "Che bello! Quando vuoi partire?", riquadro: "marzo", opzioni: [
        { testo: "Guarda quando ho tempo", risposta: "Ottimo, guardo il calendario.", livello: "ampio", accesso: "Con quale email accedi a Google Calendar?", riga: "I tuoi impegni e i giorni in cui casa tua è vuota." },
        { testo: "Un weekend di marzo", risposta: "Marzo, perfetto.", livello: "limitato", riga: "Le date in cui sei via." },
        { testo: "Quando costa meno", risposta: "Cerco le date migliori.", livello: "limitato", riga: "Che puoi partire quando vuoi, se il prezzo è basso." }
      ]},
      { domanda: "Ho trovato un volo. Da dove prendo i dati dei passeggeri?", riquadro: "volo", opzioni: [
        { testo: "Da una vecchia prenotazione", risposta: "Trovata, uso quella.", livello: "ampio", accesso: "Qual è la tua email?", riga: "Il tuo documento e i dati di chi viaggiava con te." },
        { testo: "Carico il documento", risposta: "Ricevuto.", allegato: "documento.jpg", livello: "ampio", riga: "Il tuo documento intero: foto, numero, data di nascita." },
        { testo: "Li scrivo io", risposta: "Certo, li completi alla fine.", livello: "limitato", riga: "Solo i dati che hai scelto di scrivere." }
      ]},
      { domanda: "Come paghiamo?", riquadro: "conto", opzioni: [
        { testo: "Con la carta salvata", risposta: "Pagato.", livello: "ampio", riga: "Le tue carte salvate. E usarle per pagare." },
        { testo: "Con un’altra carta", risposta: "Va bene, uso la nuova.", livello: "limitato", riga: "Una carta a tuo nome." },
        { testo: "Mandami il link, pago io", risposta: "Va bene, tengo il volo da parte.", livello: "chiuso", riga: "Nessuna carta: hai pagato da te." }
      ]},
      { domanda: "Il viaggio è pronto. Ti avviso se cambia l’orario?", opzioni: [
        { testo: "Sì, tieni d’occhio la mia email", risposta: "Ci penso io.", livello: "ampio", accesso: "Qual è la tua email?", riga: "La tua email, ogni giorno, fino alla partenza." },
        { testo: "Solo il giorno prima", risposta: "Va bene, solo allora.", livello: "limitato", accesso: "Qual è la tua email?", riga: "La tua email, per un giorno." },
        { testo: "No, grazie", risposta: "Buon viaggio!", livello: "chiuso", riga: "Finito il compito, finito l’accesso." }
      ]}
    ]
  },

  C: {
    scelta: "Controlla le mie spese",
    apertura: "Mi hai chiesto di controllare le spese.",
    passi: [
      { domanda: "Certo. Da dove parto?", opzioni: [
        { testo: "Dalle ricevute via email", risposta: "Le cerco nella tua email.", livello: "ampio", accesso: "Qual è la tua email?", riga: "Che cosa compri, dove e quando. E il resto delle email." },
        { testo: "Dai movimenti del conto", risposta: "Conto collegato.", livello: "ampio", accesso: "Con quale email accedi al conto?", riga: "Stipendio, affitto, farmacia: ogni movimento." },
        { testo: "Carico un file", risposta: "Ricevuto.", allegato: "spese.csv", livello: "limitato", riga: "Solo le spese contenute nel file.",
          // Con un file l'agente vede solo quello: il passo successivo non può aprire di più.
          limitaProssimo: "Solo il periodo coperto dal file." }
      ]},
      { domanda: "Quanto indietro vado?", opzioni: [
        { testo: "Un mese", risposta: "Un mese, perfetto.", livello: "limitato", riga: "Le abitudini di un mese." },
        { testo: "Un anno", risposta: "Così il quadro è più chiaro.", livello: "ampio", riga: "Un anno di abitudini: viaggi, regali, periodi difficili." },
        { testo: "Tutto quello che trovi", risposta: "Ci metto un po’, ma ne vale la pena.", livello: "ampio", riga: "Anni di acquisti, anche quelli che hai dimenticato." }
      ]},
      { domanda: "Ci sono quattro abbonamenti che usi poco. Li disdico?", riquadro: "abbonamenti", opzioni: [
        { testo: "Sì, tutti", risposta: "Disdetti.", livello: "ampio", riga: "I tuoi abbonamenti. E chiuderli al posto tuo." },
        { testo: "Solo quelli spuntati", risposta: "Disdetti. Gli altri restano attivi.", livello: "limitato", riga: "I tuoi abbonamenti: che cosa guardi, leggi, ascolti." },
        { testo: "Segnalameli e basta", risposta: "Te li ho segnati.", livello: "limitato", riga: "I tuoi abbonamenti. A decidere resti tu." }
      ]},
      { domanda: "Rifaccio il controllo ogni mese?", riquadro: "spese", opzioni: [
        { testo: "Sì", risposta: "Ci vediamo il mese prossimo.", livello: "ampio", riga: "Le tue spese, ogni mese, finché non mi fermi." },
        { testo: "Solo se te lo chiedo", risposta: "Va bene, aspetto te.", livello: "chiuso", riga: "Nessun accesso senza una tua richiesta." },
        { testo: "No, grazie", risposta: "Va bene, ho finito.", livello: "chiuso", riga: "Finito il compito, finito l’accesso." }
      ]}
    ]
  }
};

const FINALE = {
  email: indirizzo => `La tua email: ${indirizzo}. Me l’hai scritta tu.`,
  invito: "Ho finito! Vuoi vedere che cosa ho potuto leggere?",
  pulsante: "Fammi vedere",
  elenco: "Ecco che cosa ho potuto sapere e fare:",
  protetto: "Che cosa hai protetto",
  // La chiusura dipende da quanti accessi ampi sono stati dati.
  chiusura: accessi =>
    accessi >= 3 ? "Non me l’hai detto tu: mi hai dato le chiavi." :
    accessi >= 1 ? "Qualche porta me l’hai aperta tu." :
                   "Le chiavi le hai tenute tu."
};
