/* Panel de muestra: todo vive en localStorage de este dispositivo. No es un sistema real. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const mem = {}, get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return mem[k] ?? d } }, set = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const D = JSON.parse($('#datos').textContent), say = m => $('#aviso').textContent = m, eur = n => n.toFixed(2).replace('.', ',');
const loc = l => l == 'en' ? 'en-GB' : l, day = (d, l = 'es') => new Intl.DateTimeFormat(loc(l), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d + 'T12:00Z'));
// Respuestas en el idioma del cliente
const YES = { es: r => `Hola, ${r.n}. Tu mesa está confirmada: ${r.d}, a las ${r.h}, ${r.p} pers. ¡Te esperamos en Paralia!`, en: r => `Hello ${r.n}, your table is confirmed: ${r.d} at ${r.h}, party of ${r.p}. See you at Paralia!`, fr: r => `Bonjour ${r.n}, votre table est confirmée : ${r.d} à ${r.h}, ${r.p} pers. À bientôt chez Paralia !`, de: r => `Hallo ${r.n}, dein Tisch ist bestätigt: ${r.d} um ${r.h} Uhr, ${r.p} Pers. Bis bald im Paralia!`, it: r => `Ciao ${r.n}, il tuo tavolo è confermato: ${r.d} alle ${r.h}, ${r.p} pers. Ti aspettiamo da Paralia!`, ca: r => `Hola, ${r.n}. La teva taula està confirmada: ${r.d}, a les ${r.h}, ${r.p} pers. T’esperam a Paralia!` };
const NO = { es: r => `Hola, ${r.n}. Lo sentimos, no nos queda mesa el ${r.d} a las ${r.h}. ¿Te iría bien otra hora?`, en: r => `Hello ${r.n}, sorry, we have no table left on ${r.d} at ${r.h}. Would another time suit you?`, fr: r => `Bonjour ${r.n}, désolés, nous n’avons plus de table le ${r.d} à ${r.h}. Une autre heure vous conviendrait-elle ?`, de: r => `Hallo ${r.n}, leider haben wir am ${r.d} um ${r.h} Uhr keinen Tisch mehr. Passt dir eine andere Uhrzeit?`, it: r => `Ciao ${r.n}, ci dispiace, non abbiamo più tavoli ${r.d} alle ${r.h}. Andrebbe bene un altro orario?`, ca: r => `Hola, ${r.n}. Ho sentim, no ens queda taula ${r.d} a les ${r.h}. T’aniria bé una altra hora?` };
const EST = { nueva: 'Nueva', si: 'Confirmada', no: 'Sin mesa' };

function reservas() {
  const a = get('paralia-reservas', []);
  $('#reservas').innerHTML = `<h2>Solicitudes de mesa</h2><p class="sub">Haz una reserva en la web y aparecerá aquí. Al responder, el mensaje sale en el idioma del cliente.</p><div class="cta"><button class="btn" data-ej>Añadir una de ejemplo</button>${a.length ? '<button class="btn line" data-borrar>Borrar todas</button>' : ''}</div><div style="margin-top:26px">${a.map(r => { const v = { n: r.nombre, d: day(r.dia, r.lang), h: r.hora, p: r.pax }; return `<article class="res" data-id="${r.id}"><div class="hd"><h3>${esc(day(r.dia))}, ${esc(r.hora)}</h3><span class="tag ${r.estado}">${EST[r.estado]}</span></div><p>${esc(r.nombre)}, ${+r.pax} ${r.pax == 1 ? 'persona' : 'personas'}</p><p>${esc(r.contacto)}. Habla ${esc(r.idioma)}.</p>${r.peticion ? `<p>Petición: ${esc(r.peticion)}</p>` : ''}${r.estado == 'nueva' ? '<div class="cta"><button class="btn" data-r="si">Confirmar</button><button class="btn line" data-r="no">No hay mesa</button></div>' : `<p class="msg" lang="${r.lang}">${esc((r.estado == 'si' ? YES : NO)[r.lang](v))}</p><p class="sub">Así se enviaría al cliente. En esta demo no sale nada.</p><div class="cta"><button class="btn line" data-r="nueva">Deshacer</button></div>`}</article>` }).join('')}</div>`;
}
function carta() {
  const c = get('paralia-carta', {}), n = Object.keys(c).length;
  $('#carta').innerHTML = `<h2>Precios y platos del día</h2><p class="sub">Cambia un precio o apaga un plato que se haya terminado. Se actualiza en los seis idiomas a la vez.</p><div class="cta"><a class="btn" href="../carta/">Ver la carta</a>${n ? `<button class="btn line" data-reset>Deshacer los cambios (${n})</button>` : ''}</div>${D.menu.map((m, i) => m.g.map(g => `<div class="grp"><h3>${esc(g.t)}${i == 1 && !/Cava|Champ/.test(g.t) ? ' (vinos)' : ''}</h3>${g.p.map(([id, nm, p]) => { const x = c[id] || {}, v = x.p ?? p; return `<div class="edit" data-id="${id}" data-p="${p ?? ''}"><span class="nm">${esc(nm)}${x.off ? '<span class="chg">Hoy no disponible</span>' : ''}${x.p != null ? `<span class="chg">Antes ${p == null ? 'según mercado' : eur(p) + ' €'}</span>` : ''}</span><span class="eu"><input class="field" type="text" inputmode="decimal" value="${v == null ? '' : eur(v)}" placeholder="p. m." aria-label="Precio de ${esc(nm)}">€</span><label class="sw"><input type="checkbox" ${x.off ? '' : 'checked'} aria-label="${esc(nm)} disponible"><span></span></label></div>` }).join('')}</div>`).join('')).join('')}`;
}
function visitas() {
  const s = get('paralia-stats', {}), L = { es: 'Español', ca: 'Catalán', en: 'Inglés', de: 'Alemán', fr: 'Francés', it: 'Italiano' }, li = (o) => o.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('#visitas').innerHTML = `<h2>Qué hace la gente en la web</h2><p class="sub">Aquí se cuenta solo lo que has hecho tú en este dispositivo. En la web definitiva sumaría a todos los clientes, avisando en la política de privacidad.</p><dl class="stats">${li([['Visitas al inicio', s.inicio || 0], ['Visitas a la carta', s.carta || 0], ['Solicitudes de mesa', s.reserva || 0], ['Clics en llamar', s.llamar || 0], ['Clics en cómo llegar', s.mapa || 0]])}</dl><h2 class="sec">En qué idioma la leen</h2><dl class="stats">${li(Object.keys(L).map(k => [L[k], s['idioma-' + k] || 0]))}</dl><div class="cta"><button class="btn line" data-cero>Poner a cero</button></div>`;
}
function enlaces() {
  $('#enlaces').innerHTML = `<h2>Enlaces para Google Maps e Instagram</h2><p class="sub">Ponedlos en la ficha de Google (web, menú y reservas) y en la biografía de Instagram.</p><div style="margin-top:20px">${[['Página web', 'web'], ['Carta', 'carta'], ['Reservas', 'reservas']].map(([t, k]) => `<div class="link"><span>${t}<code>${esc(D.enlaces[k])}</code></span><button class="btn line" data-copiar="${esc(D.enlaces[k])}" aria-label="Copiar enlace: ${t}">Copiar</button></div>`).join('')}</div>
<h2 class="sec">Carta en papel</h2><p class="sub">Las tarjetas llevan un código QR que abre la carta en el idioma del cliente.</p><div class="cta"><a class="btn" href="../mesa/">Tarjetas para las mesas</a><a class="btn line" href="../carta/?imprimir">Imprimir la carta</a></div>
<h2 class="sec">Fotos que harían falta</h2><ul class="todo"><li>La terraza al atardecer, con gente cenando.</li><li>Una mesa con arroz y cócteles, con el mar detrás.</li><li>Un primer plano de cada arroz y de los cócteles de la casa.</li><li>El equipo sirviendo o cocinando, con su permiso.</li></ul><p class="sub">Mejor horizontales, originales y de 2.400 píxeles de ancho o más.</p>`;
}
const V = { reservas, carta, visitas, enlaces }, tabs = $$('[role=tab]');
const open = (k, f) => { tabs.forEach(b => { const y = b.id == 't-' + k; b.setAttribute('aria-selected', y); b.tabIndex = y ? 0 : -1; if (y && f) b.focus() }); $$('[role=tabpanel]').forEach(p => p.hidden = p.id != k); V[k]() };
tabs.forEach((b, i) => { b.onclick = () => open(b.id.slice(2)); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) open(tabs[(i + d + tabs.length) % tabs.length].id.slice(2), true) } });
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if ('ej' in s) { const a = get('paralia-reservas', []), d = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10); a.unshift({ id: Date.now(), dia: d, hora: '20:30', pax: 4, nombre: 'Cliente de ejemplo', contacto: 'ejemplo@correo.com', peticion: 'Junto al mar, si es posible', lang: 'de', idioma: 'alemán', estado: 'nueva' }); set('paralia-reservas', a); reservas(); $('[data-ej]').focus(); say('Reserva de ejemplo añadida') }
  else if ('borrar' in s) { set('paralia-reservas', []); reservas(); $('[data-ej]').focus(); say('Reservas borradas') }
  else if (s.r) { const id = b.closest('.res').dataset.id, a = get('paralia-reservas', []); a.find(x => x.id == id).estado = s.r; set('paralia-reservas', a); reservas(); $(`.res[data-id="${id}"] button`).focus(); say(EST[s.r]) }
  else if ('reset' in s) { set('paralia-carta', {}); carta(); $('#carta .btn').focus(); say('Cambios deshechos') }
  else if ('cero' in s) { set('paralia-stats', {}); visitas(); $('[data-cero]').focus() }
  else if (s.copiar) { try { await navigator.clipboard.writeText(s.copiar); b.textContent = 'Copiado' } catch { const r = document.createRange(); r.selectNodeContents($('code', b.parentNode)); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Seleccionado' } setTimeout(() => b.textContent = 'Copiar', 1800) }
});
$('#carta').addEventListener('change', e => {
  const r = e.target.closest('.edit'), id = r.dataset.id, base = r.dataset.p === '' ? null : +r.dataset.p, c = get('paralia-carta', {}), x = c[id] || {}, chk = e.target.type == 'checkbox';
  if (chk) { if (e.target.checked) delete x.off; else x.off = true }
  else { const t = e.target.value.trim().replace(',', '.'), v = +t; if (t && !(v > 0 && v < 1000)) { say('Precio no válido'); return carta() } if (!t || v === base) delete x.p; else x.p = Math.round(v * 100) / 100 }
  Object.keys(x).length ? c[id] = x : delete c[id]; set('paralia-carta', c); const y = scrollY; carta(); scrollTo(0, y); $(`.edit[data-id="${id}"] input${chk ? '[type=checkbox]' : ''}`).focus({ preventScroll: true }); say('Guardado en este dispositivo');
});
open('reservas');
})();
