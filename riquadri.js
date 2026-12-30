// I riquadri interattivi della chat. Ogni funzione riceve lo stato della conversazione
// e scegli(indice, etichetta), che vale come cliccare l'opzione con quell'indice.

function crea(tag, classe = "", testo = "") {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (testo) e.textContent = testo;
  return e;
}

function tabella(righe) {
  const t = crea("table");
  for (const [nome, valore, classe] of righe) {
    const tr = crea("tr", classe);
    const th = crea("th", "", nome);
    th.scope = "row";
    tr.append(th, crea("td", "", valore));
    t.append(tr);
  }
  return t;
}

const RIQUADRI = {

  // Giovedì e venerdì. Prima della scelta gli eventi si sovrappongono e si toccano; dopo, uno è spostato.
  agenda(stato, scegli) {
    const r = crea("div", "agenda");
    r.append(crea("span"), crea("h2", "", "Giovedì"), crea("h2", "", "Venerdì"));
    const ore = crea("div", "ore");
    [9, 10, 11, 12].forEach((h, i) => {
      const s = crea("span", "", h + ":00");
      s.style.top = i * 58 + 1 + "px";
      ore.append(s);
    });
    const giorni = [crea("div", "giorno"), crea("div", "giorno")];
    const spostato = scegli ? null : stato.ultima === 1 ? "visita" : "riunione";
    [["visita", "Visita medica", 1, 58], ["riunione", "Riunione con Marta", 0, 87]].forEach(([tipo, nome, indice, alto], n) => {
      const e = crea(scegli ? "button" : "div", "evento " + tipo, scegli ? nome.split(" ")[0] : nome);
      e.style.top = alto + "px";
      e.style.left = scegli ? n * 50 + "%" : "0";
      e.style.width = scegli ? "49%" : "100%";
      if (scegli) {
        e.type = "button";
        e.setAttribute("aria-label", `Sposta: ${nome}`);
        e.onclick = () => scegli(indice);
      }
      giorni[spostato === tipo ? 1 : 0].append(e);
    });
    r.append(ore, ...giorni);
    return r;
  },

  // Marzo comincia di lunedì. Si toccano i weekend, da venerdì a domenica.
  marzo(stato, scegli) {
    const r = crea("div");
    const mese = crea("div", "mese");
    ["L", "M", "M", "G", "V", "S", "D"].forEach(g => mese.append(crea("b", "", g)));
    for (let g = 1; g <= 31; g++) {
      if ((g - 1) % 7 < 4) { mese.append(crea("span", "", String(g))); continue; }
      const b = crea("button");
      const da = g, a = g + 2;
      b.type = "button";
      b.setAttribute("aria-label", `Dal ${da} al ${a} marzo`);
      b.append(...[da, da + 1, a].map(n => crea("i", "", String(n))));
      b.querySelectorAll("i").forEach(i => { i.style.fontStyle = "normal"; });
      b.onclick = () => {
        stato.date = `${da}–${a} marzo`;
        b.classList.add("scelto");
        scegli(1, `Dal ${da} al ${a} marzo`);
      };
      mese.append(b);
      g = a;
    }
    r.append(crea("h2", "", "Marzo"), mese);
    return r;
  },

  volo(stato) {
    const v = DATI.volo, r = crea("div", "volo"), tratta = crea("p", "tratta");
    tratta.append(crea("span", "", v.da), crea("i"), crea("span", "", v.a));
    r.append(tratta, tabella([
      ["Date", stato.date || v.date],
      ["Orario di andata", v.ore],
      ["Passeggero", "da completare"]
    ]));
    return r;
  },

  conto() {
    const r = crea("div"), totale = DATI.conto.reduce((s, [, n]) => s + n, 0);
    r.append(crea("h2", "", "Riepilogo"), tabella([...DATI.conto.map(([n, e]) => [n, e + " €"]), ["Totale", totale + " €", "totale"]]));
    return r;
  },

  // "Solo quelli spuntati" si attiva quando c'è almeno una spunta.
  abbonamenti() {
    const r = crea("div", "abbonamenti");
    r.append(crea("h2", "", "Tocca quelli da disdire"));
    DATI.abbonamenti.forEach(([nome, prezzo, uso]) => {
      const l = crea("label"), c = crea("input"), testo = crea("span", "", nome);
      c.type = "checkbox";
      c.onchange = () => r.aggiorna();
      testo.append(crea("small", "", "Usato " + uso));
      l.append(c, testo, crea("span", "", prezzo));
      r.append(l);
    });
    r.aggiorna = () => {
      const b = document.querySelectorAll("#opzioni > button")[1];
      if (b) b.disabled = !r.querySelector(":checked");
    };
    return r;
  },

  spese() {
    const r = crea("div", "spese"), max = Math.max(...DATI.spese.map(s => s[1]));
    r.append(crea("h2", "", "La tua media al mese"));
    DATI.spese.forEach(([nome, euro]) => {
      const riga = crea("div"), barra = crea("i");
      barra.style.width = euro / max * 100 + "%";
      riga.append(crea("span", "", nome), barra, crea("b", "", euro + " €"));
      r.append(riga);
    });
    return r;
  }
};
