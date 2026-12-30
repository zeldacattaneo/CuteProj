// Logica della conversazione. I testi stanno in scenari.js.
// Le scelte restano in memoria solo finché la pagina è aperta: niente cookie, niente archivio, niente rete.

const $ = id => document.getElementById(id);
const AVATAR = ["muse", "dots", "mico"];
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

let turno = 0;          // cambia a ogni ripartenza e annulla le attese in corso
let ramo = null;
let scelte = [];
let stato = {};         // email scritta, date scelte, evento spostato: vive solo in questa pagina

// --- Rivelazione: dalle scelte alle righe da mostrare -----------------------

function componi(codice, indici) {
  const passi = RAMI[codice].passi;
  let limite = null;
  const voci = indici.map((i, n) => {
    const opzione = passi[n].opzioni[i];
    const voce = limite ? { livello: "limitato", riga: limite } : { livello: opzione.livello, riga: opzione.riga };
    limite = opzione.limitaProssimo || null;
    return voce;
  });
  const ampi = voci.filter(v => v.livello === "ampio").length;
  return {
    apertura: RAMI[codice].apertura,
    accessi: voci.filter(v => v.livello !== "chiuso"),
    protetti: voci.filter(v => v.livello === "chiuso"),
    ampi,
    chiusura: FINALE.chiusura(ampi)
  };
}

// --- Chat -------------------------------------------------------------------

const attendi = ms => new Promise(ok => setTimeout(ok, calmo ? Math.min(ms, 150) : ms));

function inFondo() {
  $("messaggi").scrollTop = $("messaggi").scrollHeight;
}

function fumetto(testo, chi, nota) {
  const p = document.createElement("p");
  p.className = "fumetto " + chi;
  p.textContent = testo;
  if (nota) p.append(Object.assign(document.createElement("span"), { className: "nota", textContent: nota }));
  $("messaggi").append(p);
  inFondo();
}

async function agente(testo) {
  const mio = turno;
  const punti = document.createElement("div");
  punti.className = "fumetto agente scrive";
  punti.setAttribute("aria-hidden", "true");
  punti.innerHTML = "<i></i><i></i><i></i>";
  $("messaggi").append(punti);
  inFondo();
  await attendi(500 + testo.length * 14);
  punti.remove();
  if (mio !== turno) return false;
  fumetto(testo, "agente");
  return true;
}

function mostraOpzioni(testi, quandoScelta, classe = "") {
  const area = $("opzioni");
  area.replaceChildren(...testi.map((testo, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = classe;
    b.textContent = testo;
    b.onclick = () => quandoScelta(i);
    return b;
  }));
  inFondo();
  if (ramo) area.focus({ preventScroll: true });
}

// Mostra il campo email al posto delle opzioni. Restituisce l'indirizzo, oppure null con "Indietro".
function chiediEmail(domanda) {
  const modulo = document.createElement("form");
  modulo.className = "email";
  modulo.noValidate = true;
  modulo.autocomplete = "off";
  modulo.innerHTML = `
    <label for="email"></label>
    <input id="email" type="email" inputmode="email" autocomplete="off" autocapitalize="off" spellcheck="false"
           placeholder="nome@esempio.it" aria-describedby="email-errore" required>
    <p id="email-errore" role="alert"></p>
    <div><button type="button">Indietro</button><button class="pieno">Collega</button></div>`;
  modulo.querySelector("label").textContent = domanda;
  $("opzioni").replaceChildren(modulo);
  const campo = $("email");
  campo.focus();
  inFondo();
  return new Promise(ok => {
    modulo.querySelector("[type=button]").onclick = () => ok(null);
    modulo.onsubmit = e => {
      e.preventDefault();
      campo.value = campo.value.trim();
      if (campo.checkValidity()) return ok(campo.value);
      $("email-errore").textContent = "Scrivi un indirizzo come nome@esempio.it";
      campo.focus();
    };
  });
}

function mostraRiquadro(nome, scegli) {
  const r = RIQUADRI[nome](stato, scegli);
  r.classList.add("riquadro-chat");
  $("messaggi").append(r);
  inFondo();
  return r;
}

async function inizia() {
  turno++;
  ramo = null;
  scelte = [];
  stato = {};
  $("consigli").hidden = $("rivelazione").hidden = true;
  $("chat").hidden = false;
  $("opzioni").replaceChildren();
  const saluto = new Image();
  saluto.src = immagine;
  saluto.alt = "";
  saluto.className = "saluto";
  $("messaggi").replaceChildren(saluto);
  scrollTo(0, 0);

  if (!await agente(INIZIO)) return;
  const codici = Object.keys(RAMI);
  mostraOpzioni(codici.map(c => RAMI[c].scelta), i => {
    ramo = codici[i];
    $("opzioni").replaceChildren();
    fumetto(RAMI[ramo].scelta, "utente");
    domanda(0);
  });
}

async function domanda(n) {
  const passo = RAMI[ramo].passi[n];
  if (!await agente(passo.domanda)) return;
  let riquadro = null, occupato = false;

  // Si può rispondere con i pulsanti in basso o toccando il riquadro.
  const scegli = async (i, etichetta) => {
    if (occupato) return;
    occupato = true;
    const mio = turno, o = passo.opzioni[i];
    let appenaScritta = "";
    if (o.accesso && !stato.email) {
      appenaScritta = await chiediEmail(o.accesso);
      if (mio !== turno) return;
      if (!appenaScritta) { occupato = false; return opzioni(); }
      stato.email = appenaScritta;
    }
    $("opzioni").replaceChildren();
    riquadro?.querySelectorAll("button, input").forEach(b => { b.disabled = true; });
    scelte.push(i);
    stato.ultima = i;
    fumetto(etichetta || o.testo, "utente", appenaScritta || o.allegato);
    if (!await agente(o.risposta)) return;
    if (o.dopo) {
      mostraRiquadro(o.dopo);
      await attendi(1200);
      if (mio !== turno) return;
    }
    if (n + 1 < RAMI[ramo].passi.length) return domanda(n + 1);
    if (!await agente(FINALE.invito)) return;
    mostraOpzioni([FINALE.pulsante], rivela, "pieno");
  };
  const opzioni = () => {
    mostraOpzioni(passo.opzioni.map(o => o.testo), i => scegli(i));
    riquadro?.aggiorna?.();
  };

  if (passo.riquadro) riquadro = mostraRiquadro(passo.riquadro, scegli);
  opzioni();
}

// --- Finale -----------------------------------------------------------------

// Lamelle che si aprono sugli occhi, come nei manifesti.
function lamelle(l, a, occhi) {
  const n = 13, p = a / n;
  let s = "";
  for (let i = 0; i <= n; i++) {
    const y = i * p, d = y - occhi;
    const c = y + (d < 0 ? -1 : 1) * 60 * Math.exp(-Math.abs(d) / 34), t = p * .56;
    s += `<path d="M0 ${y}Q${l / 2} ${c} ${l} ${y}V${y + t}Q${l / 2} ${c + t} 0 ${y + t}Z" fill="#0026ff"/>` +
         `<path d="M0 ${y}Q${l / 2} ${c} ${l} ${y}" fill="none" stroke="#99abff" stroke-width="2"/>`;
  }
  return `<svg viewBox="0 0 ${l} ${a}" preserveAspectRatio="none">${s}</svg>`;
}

async function rivela() {
  const mio = turno;
  const esito = componi(ramo, scelte);
  const riga = (v, classe = "") => Object.assign(document.createElement("li"), { textContent: v.riga, className: classe });

  $("opzioni").replaceChildren();
  $("rivelazione-titolo").textContent = esito.apertura;
  $("rivelazione-elenco").textContent = FINALE.elenco;
  $("accessi").replaceChildren(...esito.accessi.map(v => riga(v, v.livello)));
  if (stato.email) $("accessi").prepend(riga({ riga: FINALE.email(stato.email) }, "ampio"));
  $("protetti-titolo").textContent = FINALE.protetto;
  $("protetti").replaceChildren(...esito.protetti.map(v => riga(v)));
  $("protetti-blocco").hidden = esito.protetti.length === 0;
  $("chiusura").textContent = esito.chiusura;
  document.querySelectorAll(".passo").forEach(e => e.classList.remove("visto"));

  $("veneziana").classList.add("chiusa");
  await attendi(1100);
  if (mio !== turno) return;
  $("chat").hidden = true;
  $("rivelazione").hidden = false;
  scrollTo(0, 0);
  $("rivelazione-titolo").focus({ preventScroll: true });
  $("veneziana").classList.remove("chiusa");

  const daMostrare = [...$("accessi").children, ...document.querySelectorAll(".passo:not([hidden])")];
  for (const e of daMostrare) {
    await attendi(900);
    if (mio !== turno) return;
    e.classList.add("visto");
  }
}

$("avanti").onclick = () => {
  turno++;
  // L'email sparisce dalla memoria e dalla pagina, come dice il testo.
  $("email-cancellata").hidden = !stato.email;
  stato = {};
  $("messaggi").replaceChildren();
  $("accessi").replaceChildren();
  $("rivelazione").hidden = true;
  $("consigli").hidden = false;
  scrollTo(0, 0);
  $("consigli-titolo").focus({ preventScroll: true });
};
$("ricomincia").onclick = inizia;

// --- Avvio ------------------------------------------------------------------

// L'avatar dipende dal QR: index.html?avatar=muse, dots oppure mico.
const richiesto = new URLSearchParams(location.search).get("avatar");
const avatar = AVATAR.includes(richiesto) ? richiesto : AVATAR[0];
const immagine = `img/${avatar}.png`;
document.querySelectorAll("[data-avatar]").forEach(i => { i.src = immagine; });

// Dove stanno gli occhi in ogni immagine, per centrarli nell'apertura.
const SGUARDO = {
  muse: { larga: 330, sopra: 12 },
  dots: { larga: 420, sopra: -45 },
  mico: { larga: 300, sopra: -45 }
}[avatar];
const ritaglio = $("finestra").querySelector("img");
ritaglio.style.width = SGUARDO.larga + "px";
ritaglio.style.top = SGUARDO.sopra + "px";
$("finestra").insertAdjacentHTML("beforeend", lamelle(600, 220, 105));

$("veneziana").innerHTML = Array.from({ length: 16 }, (_, n) => `<i style="--n:${n}"></i>`).join("");

inizia();
