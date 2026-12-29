/* Panel de muestra: todo vive en localStorage de este dispositivo. No es un sistema real.
   Pensado para quien no usa apps: un inicio con tareas, una sola cosa por pantalla, botones que dicen lo que hacen,
   pregunta antes de lo importante y «Deshacer» después de cada cambio. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const mem = {}, get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return mem[k] ?? d } }, set = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const D = JSON.parse($('#datos').textContent), M = $('#main'), eur = n => n.toFixed(2).replace('.', ',');
const loc = l => l == 'en' ? 'en-GB' : l, day = (d, l = 'es') => new Intl.DateTimeFormat(loc(l), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d + 'T12:00Z'));
// Respuestas en el idioma del cliente
const YES = { es: r => `Hola, ${r.n}. Tu mesa está confirmada: ${r.d}, a las ${r.h}, ${r.p} pers. ¡Te esperamos en Paralia!`, en: r => `Hello ${r.n}, your table is confirmed: ${r.d} at ${r.h}, party of ${r.p}. See you at Paralia!`, fr: r => `Bonjour ${r.n}, votre table est confirmée : ${r.d} à ${r.h}, ${r.p} pers. À bientôt chez Paralia !`, de: r => `Hallo ${r.n}, dein Tisch ist bestätigt: ${r.d} um ${r.h} Uhr, ${r.p} Pers. Bis bald im Paralia!`, it: r => `Ciao ${r.n}, il tuo tavolo è confermato: ${r.d} alle ${r.h}, ${r.p} pers. Ti aspettiamo da Paralia!`, ca: r => `Hola, ${r.n}. La teva taula està confirmada: ${r.d}, a les ${r.h}, ${r.p} pers. T’esperam a Paralia!` };
const NO = { es: r => `Hola, ${r.n}. Lo sentimos, no nos queda mesa el ${r.d} a las ${r.h}. ¿Te iría bien otra hora?`, en: r => `Hello ${r.n}, sorry, we have no table left on ${r.d} at ${r.h}. Would another time suit you?`, fr: r => `Bonjour ${r.n}, désolés, nous n’avons plus de table le ${r.d} à ${r.h}. Une autre heure vous conviendrait-elle ?`, de: r => `Hallo ${r.n}, leider haben wir am ${r.d} um ${r.h} Uhr keinen Tisch mehr. Passt dir eine andere Uhrzeit?`, it: r => `Ciao ${r.n}, ci dispiace, non abbiamo più tavoli ${r.d} alle ${r.h}. Andrebbe bene un altro orario?`, ca: r => `Hola, ${r.n}. Ho sentim, no ens queda taula ${r.d} a les ${r.h}. T’aniria bé una altra hora?` };
const RICE = { es: 'Arroz encargado', en: 'Rice dish ordered', fr: 'Riz commandé', de: 'Vorbestelltes Reisgericht', it: 'Riso ordinato', ca: 'Arròs encarregat' };
const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date), mas = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10), Cap = x => x[0].toUpperCase() + x.slice(1);
const dd = d => d == hoy() ? 'hoy' : d == mas(hoy(), 1) ? 'mañana' : 'el ' + day(d), min = h => +h.slice(0, 2) * 60 + +h.slice(3), hh = x => `${x / 60 | 0}:${String(x % 60).padStart(2, '0')}`, tramo = (a, b, c) => { const o = []; for (let x = min(a); x <= min(b); x += c) o.push(hh(x)); return o };
const horario = () => get('paralia-horario', D.horario), bloques = c => [...c.comida.filter(t => t.horas.length).map((t, i) => ({ servicio: 'comida', nombre: ['Primer turno', 'Segundo turno'][i], horas: t.horas, mesas: t.mesas })), ...tramo(c.cena.desde, c.cena.hasta, c.cena.cada).map(h => ({ servicio: 'cena', nombre: '', horas: [h], mesas: c.cena.mesas }))];
const cierres = () => get('paralia-cierres', []), all = () => get('paralia-reservas', []), lasRes = () => get('paralia-resenas', D.resenas), aviso = () => get('paralia-aviso', null);
const temp = d => { const a = aviso(); return a?.tipo == 'nTemp' && d < a.desde }, vigente = a => a && (a.tipo == 'libre' || (a.tipo == 'nTemp' ? hoy() < a.desde : a.dia == hoy()));
const arroces = D.menu[0].g.find(g => g.pp).p.map(p => p[1]), pers = n => n + (n == 1 ? ' persona' : ' personas'), mesas = n => n + (n == 1 ? ' mesa' : ' mesas'), nres = n => n + (n == 1 ? ' reserva' : ' reservas'), PL = Object.fromEntries(D.menu.flatMap(m => m.g.flatMap(g => g.p)).map(p => [p[0], p]));
const delDia = d => all().filter(r => r.dia == d && r.estado != 'no').sort((a, b) => min(a.hora) - min(b.hora)), suma = a => a.reduce((n, r) => n + +r.pax, 0);
const pendientes = () => all().filter(r => r.dia >= hoy() && !r.tel && (r.estado == 'nueva' || !r.avisado)).sort((a, b) => a.dia == b.dia ? min(a.hora) - min(b.hora) : a.dia < b.dia ? -1 : 1);
const mes = (d, l = 'es', y) => new Intl.DateTimeFormat(loc(l), { month: 'long', ...(y ? { year: 'numeric' } : {}), timeZone: 'UTC' }).format(new Date(d.slice(0, 7) + '-15T12:00Z'));
const CO = ['es', 'en', 'fr', 'de', 'it', 'ca'], LG = ['Español', 'Inglés', 'Francés', 'Alemán', 'Italiano', 'Catalán'], txAviso = (a, i = 0) => a.tipo == 'libre' ? a.texto : D.avisos[a.tipo][i].replace('{m}', a.tipo == 'nTemp' ? mes(a.desde, CO[i]) : '');
// WhatsApp: número en formato internacional; los fijos españoles no llevan botón
const wa = x => { const p = /^\s*(\+|00)/.test(x), n = x.replace(/\D/g, '').replace(/^00/, ''); return p ? (/^34[89]/.test(n) ? '' : n) : /^[67]\d{8}$/.test(n) ? '34' + n : '' }, telf = x => /\d{6}/.test(x.replace(/\D/g, '')) ? 'tel:' + x.replace(/[^\d+]/g, '') : '';
const resp = r => (r.estado == 'si' ? YES : NO)[r.lang]({ n: r.nombre, d: day(r.dia, r.lang), h: r.hora, p: r.pax }) + (r.estado == 'si' && r.arrozL ? ` ${RICE[r.lang]}: ${r.arrozL}.` : '');
// Cuántas mesas hay ya a esa hora, sin contar la propia reserva
const ocupa = (d, h, id) => { const b = bloques(horario()).find(x => x.horas.includes(h)); return { n: all().filter(r => r.dia == d && r.estado == 'si' && r.id != id && (b ? b.horas : [h]).includes(r.hora)).length, max: b?.mesas ?? null } };

let dia = hoy(), busca = '', abiertos = new Set, edit = null, antes = null, reloj;
const CLAVES = ['reservas', 'horario', 'cierres', 'carta', 'aviso', 'plato', 'resenas', 'stats'].map(k => 'paralia-' + k);
const say = m => $('#aviso').textContent = m, foto = () => Object.fromEntries(CLAVES.map(k => [k, get(k, null)]));
const quitaToast = () => { $('#toast').hidden = true; antes = null; clearTimeout(reloj) };
const toast = (m, conDeshacer = true) => { $('#toastT').textContent = m; $('#undo').hidden = !conDeshacer; $('#toast').hidden = false; say(m); clearTimeout(reloj); reloj = setTimeout(quitaToast, 15e3) };
// Todo cambio pasa por aquí: guarda cómo estaba, cambia, repinta y ofrece deshacer
const hacer = (m, f, ir, foco) => { const a = foto(); f(); antes = a; if (ir && location.hash != '#' + ir) { conserva = true; location.hash = ir } else pinta(foco); toast(m) };
const guarda = (id, x) => set('paralia-reservas', all().map(r => r.id == id ? { ...r, ...x } : r));
// Ventana con una pregunta y dos botones claros
const D_ = $('#dlg'), pregunta = (t, p, si, no = 'No, volver') => new Promise(ok => { D_.innerHTML = `<h2 id="dlgT">${t}</h2>${p}<div class="dcta"><button class="btn" value="si">${si}</button><button class="btn line" value="">${no}</button></div>`; D_.returnValue = ''; $$('button', D_).forEach(b => b.onclick = () => D_.close(b.value)); D_.onclose = () => ok(D_.returnValue == 'si'); D_.showModal() });

const I = d => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { reservas: I('<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>'), apuntar: I('<path d="M4 20l1-4L16 5l3 3L8 19zM13 8l3 3"/>'), acabado: I('<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>'), precios: I('<path d="M17 7.5A6 6 0 1 0 17 16.500M4.500 10.500h8M4.500 13.500h7"/>'), plato: I('<path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 10V7.500M10.500 7.500h3"/>'), avisar: I('<path d="M4 10v4h3l7 4V6l-7 4zM17.500 9.500a4 4 0 0 1 0 5"/>') };
const cab = (t, p = '') => `<a class="back" href="#inicio">Volver al inicio</a><h1 tabindex="-1">${t}</h1>${p ? `<p class="sub">${p}</p>` : ''}`;
const fila = (k, t, p) => `<li><a href="#${k}">${IC[k] || ''}<span><b>${t}</b>${p ? `<small>${p}</small>` : ''}</span></a></li>`;

/* ---------- Pantallas ---------- */
const V = {
inicio() {
  const pe = pendientes(), nu = pe.filter(r => r.estado == 'nueva').length, sin = pe.length - nu, h = delDia(hoy()), a = aviso(), c = get('paralia-carta', {}), off = Object.keys(c).filter(k => c[k].off && PL[k]), p = get('paralia-plato', null), pd = p?.dia == hoy(), cer = cierres().includes(hoy());
  const web = [vigente(a) && [`Sale el aviso «${esc(txAviso(a))}»`, 'avisar'], cer && !(vigente(a) && a.dia) && ['Hoy no se puede reservar', 'avisar'], off.length && [off.length == 1 ? `${esc(PL[off[0]][1])} sale como acabado` : `${off.length} platos salen como acabados`, 'acabado'], pd && [`Plato del día: ${esc(p.id ? PL[p.id]?.[1] : p.texto)}`, 'plato']].filter(Boolean);
  return `<h1 tabindex="-1">¿Qué necesitas hacer?</h1><p class="sub">${Cap(day(hoy()))}. ${h.length ? `Hoy tienes ${mesas(h.length)}, ${pers(suma(h))}.` : 'Hoy no tienes reservas.'}</p>
${pe.length ? `<a class="urge" href="#responder"><b>${nu ? (nu == 1 ? '1 cliente espera respuesta' : nu + ' clientes esperan respuesta') : sin == 1 ? 'Falta avisar a 1 cliente' : `Falta avisar a ${sin} clientes`}</b><span class="btn">${nu ? 'Responder' : 'Avisar'}</span></a>` : '<p class="ok">No hay clientes esperando respuesta.</p>'}
<ul class="tareas">${fila('reservas', 'Ver las reservas', 'Hoy, mañana o cualquier día')}${fila('apuntar', 'Apuntar una reserva', 'Cuando te llaman por teléfono')}${fila('acabado', 'Se ha acabado un plato', 'Para que nadie lo pida')}${fila('precios', 'Cambiar un precio', 'Comida, vinos y cócteles')}${fila('plato', 'Poner el plato del día', 'Mañana se quita solo')}${fila('avisar', 'Cerrar o poner un aviso', 'Viento, evento, completo')}</ul>
${web.length ? `<h2>Ahora mismo en la web</h2><ul class="ahora">${web.map(([t, k]) => `<li><span>${t}</span><a href="#${k}">Cambiar</a></li>`).join('')}</ul>` : ''}
<h2>De vez en cuando</h2><ul class="tareas menos">${fila('horario', 'Horas y número de mesas')}${fila('resenas', 'Reseñas de clientes')}${fila('enlaces', 'Código QR, carta en papel y enlaces')}${fila('visitas', 'Cuánta gente mira la web')}</ul>
<section class="muestra"><h2>Prueba sin miedo</h2><p class="sub">Esto es una muestra. Lo que toques solo cambia en este dispositivo y nadie recibe nada, salvo que tú envíes un WhatsApp. El panel de verdad llevará contraseña.</p><div class="cta"><button class="btn line" data-ej>${all().some(r => r.ej) ? 'Quitar las reservas inventadas' : 'Practicar con reservas inventadas'}</button><button class="btn line" data-letra aria-pressed="${!!get('paralia-letra', 0)}">${get('paralia-letra', 0) ? 'Letra normal' : 'Letra más grande'}</button><button class="lnk" data-borrar>Dejar la muestra como al principio</button></div></section>`;
},
responder() {
  const a = pendientes();
  return cab('Responder a clientes', a.length ? 'Primero di si hay mesa. Después, avisa al cliente.' : '') + (a.map(r => ficha(r, true)).join('') || '<p class="ok">Ya está todo respondido.</p><div class="cta"><a class="btn" href="#reservas">Ver las reservas</a></div>');
},
reservas() {
  const v = delDia(dia), ts = bloques(horario()), ci = cierres(), cer = ci.includes(dia), fuera = temp(dia), ar = v.filter(r => r.arroz), nu = pendientes().length, h = hoy(), sab = new Set(ts.flatMap(t => t.horas)), raras = v.filter(r => !sab.has(r.hora));
  return cab('Reservas') + `<div class="chips dias">${[[h, 'Hoy'], [mas(h, 1), 'Mañana'], [mas(h, 2), Cap(day(mas(h, 2)).split(',')[0])]].map(([d, t]) => `<button data-ir="${d}" aria-pressed="${d == dia}">${t}</button>`).join('')}</div><label for="verdia">Otro día</label><input class="field" type="date" id="verdia" value="${dia}">
<h2 id="diaH" tabindex="-1">${Cap(day(dia))}</h2><p class="total">${v.length ? `${mesas(v.length)}, ${pers(suma(v))}` : 'No hay reservas este día.'}</p>
${nu ? `<p class="advice"><a href="#responder">${nu == 1 ? 'Hay 1 cliente pendiente de respuesta o aviso' : `Hay ${nu} clientes pendientes de respuesta o aviso`}</a></p>` : ''}${fuera ? '<p class="advice">Fuera de temporada: en la web no se puede reservar este día.</p>' : cer ? '<p class="advice">Día cerrado: en la web no se puede reservar. Las reservas que ya había siguen aquí.</p>' : ''}
<div class="cta"><button class="btn" data-apuntar>Apuntar una reserva</button>${v.length ? '<button class="btn line" data-hoja>Imprimir la lista</button>' : ''}</div>
${ar.length ? `<div class="box"><h3>Arroces para cocina</h3><ul class="rice">${ar.map(r => `<li><b>${r.hora}</b> ${esc(r.arroz)}, para ${+r.pax}${r.estado == 'nueva' ? ' (sin confirmar)' : ''}</li>`).join('')}</ul></div>` : ''}
${['comida', 'cena'].map(sv => { const q = ts.filter(t => t.servicio == sv), con = q.map(t => [t, v.filter(r => t.horas.includes(r.hora))]).filter(x => x[1].length); return con.length ? `<section class="serv"><h2>${Cap(sv)}</h2>${con.map(([t, rs]) => `<section class="turno"><div class="hd"><h3>${t.horas.join(' y ')}</h3><p class="oc${t.mesas != null && rs.length > t.mesas ? ' over' : ''}">${t.mesas == null ? mesas(rs.length) : `${rs.length} de ${mesas(t.mesas)}${rs.length == t.mesas ? ', completo' : rs.length > t.mesas ? ', te has pasado' : ''}`}</p></div>${rs.map(r => ficha(r, false, t.horas.length > 1)).join('')}</section>`).join('')}</section>` : '' }).join('')}
${raras.length ? `<section class="serv"><h2>Fuera del horario actual</h2>${raras.map(r => ficha(r, false, true)).join('')}</section>` : ''}
${fuera ? '' : `<details class="mas" id="cerrar"${abiertos.has('cerrar') ? ' open' : ''}><summary>Cerrar este día o una hora</summary><p class="sub">Lo que cierres deja de ofrecerse en la web. Las reservas que ya tienes no se tocan.</p><div class="cta"><button class="btn line" data-cerrar="${dia}">${cer ? 'Volver a abrir el día' : 'Cerrar todo el día'}</button></div>${cer ? '' : `<ul class="horas">${ts.map(t => { const ks = t.horas.map(x => dia + ' ' + x), c = ks.every(k => ci.includes(k)); return `<li><span>${t.horas.join(' y ')}${c ? ' <em>cerrada</em>' : ''}</span><button class="mini" data-cerrar="${ks.join()}" aria-label="${c ? 'Abrir' : 'Cerrar'} las ${t.horas.join(' y ')}">${c ? 'Abrir' : 'Cerrar'}</button></li>` }).join('')}</ul>`}</details>`}`;
},
apuntar() {
  const r = edit || {}, h = hoy(), d = r.dia || dia, pre = d == h ? 0 : d == mas(h, 1) ? 1 : 2;
  return `<a class="back" href="#${edit ? 'reservas' : 'inicio'}">${edit ? 'Volver sin cambiar nada' : 'Volver al inicio'}</a><h1 tabindex="-1">${edit ? 'Cambiar la reserva de ' + esc(r.nombre) : 'Apuntar una reserva'}</h1><form id="ftel" novalidate>
<fieldset><legend>¿Qué día?</legend><div class="opts tres">${['Hoy', 'Mañana', 'Otro día'].map((t, i) => `<label><input type="radio" name="qd" value="${i}"${i == pre ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div><div id="otro"${pre == 2 ? '' : ' hidden'}><label class="sr" for="td">Fecha</label><input class="field" type="date" id="td" min="${h}" value="${d}"></div><p class="cual" id="cual"></p></fieldset>
<div><span class="lab" id="lp">¿Cuántas personas?</span><div class="step"><button type="button" class="rnd" data-pax="-1" aria-label="Una persona menos">−</button><output id="tp" aria-labelledby="lp">${r.pax || 2}</output><button type="button" class="rnd" data-pax="1" aria-label="Una persona más">+</button></div></div>
<fieldset><legend>¿A qué hora?</legend><div id="ths"></div></fieldset>
<div><label for="tn">¿A nombre de quién?</label><input class="field" id="tn" maxlength="60" autocomplete="off" value="${esc(r.nombre)}"></div>
<div><label for="tc">Teléfono, si te lo da</label><input class="field" id="tc" type="tel" maxlength="40" inputmode="tel" autocomplete="off" value="${esc(r.contacto)}"></div>
<div><label for="ta">¿Encarga arroz?</label><select class="field" id="ta"><option value="">No</option>${arroces.map(x => `<option${x == r.arroz ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
<div><label for="tq">Algo más (trona, alergia, junto al mar)</label><input class="field" id="tq" maxlength="200" autocomplete="off" value="${esc(r.peticion)}"></div>
<p class="err" id="te" role="alert"></p><button class="btn">${edit ? 'Guardar los cambios' : 'Guardar la reserva'}</button></form>`;
},
acabado() {
  const c = get('paralia-carta', {}), off = Object.keys(c).filter(k => c[k].off && PL[k]);
  return cab('Se ha acabado un plato', 'En la carta de la web saldrá como no disponible, en los seis idiomas.') + (off.length ? `<div class="box"><h2>Ahora no hay</h2><ul class="lista">${off.map(k => `<li><span>${esc(PL[k][1])}</span><button class="mini" data-off="${k}" aria-label="Vuelve a haber ${esc(PL[k][1])}">Vuelve a haber</button></li>`).join('')}</ul></div>` : '') + lista(p => c[p[0]]?.off ? '<em>Acabado</em>' : `<button class="mini" data-off="${p[0]}" aria-label="Se ha acabado ${esc(p[1])}">Se ha acabado</button>`);
},
precios() {
  const c = get('paralia-carta', {}), ca = Object.keys(c).filter(k => c[k].p != null && PL[k]);
  return cab('Cambiar un precio', 'Toca un plato y escribe el precio nuevo. Cambia en los seis idiomas a la vez.') + (ca.length ? `<div class="box"><h2>Precios que has cambiado</h2><ul class="lista">${ca.map(k => `<li><span>${esc(PL[k][1])}<small>Antes ${pre(PL[k][2])}</small></span><button class="mini" data-precio="${k}">${eur(c[k].p)} €</button></li>`).join('')}</ul></div>` : '') + lista(p => `<button class="mini pr" data-precio="${p[0]}" aria-label="Cambiar el precio de ${esc(p[1])}, ahora ${pre(c[p[0]]?.p ?? p[2])}">${pre(c[p[0]]?.p ?? p[2])}</button>`);
},
plato() {
  const p = get('paralia-plato', null), y = p?.dia == hoy(), nm = y ? (p.id ? PL[p.id]?.[1] : p.texto) : '', otro = y && !p.id;
  return cab('Plato del día', 'Sale en la portada y arriba en la carta. Mañana se quita solo.') + (nm ? `<div class="box"><h2>Hoy sale este</h2><p class="gr">${esc(nm)}${p.precio != null ? `, ${eur(p.precio)} €` : ''}</p><div class="cta"><button class="btn line" data-noplato>Quitar</button></div></div>` : '') + `<form id="fplato" novalidate><fieldset><legend>${nm ? '¿Quieres cambiarlo?' : '¿Qué plato es?'}</legend><div class="opts dos"><label><input type="radio" name="qp" value="c"${otro ? '' : ' checked'}><span>Está en la carta</span></label><label><input type="radio" name="qp" value="o"${otro ? ' checked' : ''}><span>Es otro</span></label></div></fieldset>
<div id="pc"${otro ? ' hidden' : ''}><label for="pid">Elige el plato</label><select class="field" id="pid"><option value="">Toca para elegir</option>${D.menu[0].g.map(g => `<optgroup label="${esc(g.t)}">${g.p.map(x => `<option value="${x[0]}"${y && p.id == x[0] ? ' selected' : ''}>${esc(x[1])}</option>`).join('')}</optgroup>`).join('')}</select></div><div id="po"${otro ? '' : ' hidden'}><label for="ptx">Escribe el plato</label><input class="field" id="ptx" maxlength="80" value="${otro ? esc(p.texto) : ''}"><p class="sub">Saldrá tal cual en todos los idiomas.</p></div>
<div><label for="ppr">Precio, si quieres ponerlo</label><input class="field corto" id="ppr" inputmode="decimal" autocomplete="off" value="${y && p.precio != null ? eur(p.precio) : ''}"></div><p class="err" id="pe" role="alert"></p><button class="btn">Poner como plato del día</button></form>`;
},
avisar() {
  const a = aviso(), v = vigente(a), h = hoy(), ci = cierres().filter(d => d.length == 10 && d >= h && !(v && a.cerro && d == h)).sort(), ms = Array.from({ length: 11 }, (_, i) => new Date(Date.UTC(+h.slice(0, 4), +h.slice(5, 7) + i, 1)).toISOString().slice(0, 10));
  return cab('Cerrar o poner un aviso', v ? '' : 'El aviso sale arriba en toda la web, ya traducido.') + (v ? `<div class="box"><h2>Ahora sale este aviso</h2><p class="gr">${esc(txAviso(a))}</p><details><summary>Ver en los otros idiomas</summary><dl class="langs">${LG.slice(1).map((n, i) => `<div><dt>${n}</dt><dd lang="${CO[i + 1]}">${esc(txAviso(a, i + 1))}</dd></div>`).join('')}</dl></details><div class="cta"><button class="btn" data-noaviso>Quitar el aviso</button><a class="btn line" href="../">Verlo en la web</a></div></div>` : '') + `<h2>¿Qué pasa hoy?</h2><ul class="grandes">${['nViento', 'nEvento', 'nLleno'].map(k => `<li><button data-aviso="${k}">${esc(D.avisos[k][0])}</button></li>`).join('')}</ul>
<h2>Cerrar otro día</h2><div class="inl"><label class="sr" for="cd">Día que cierras</label><input class="field" type="date" id="cd" min="${h}"><button class="btn line" data-cierradia>Cerrar ese día</button></div><p class="err" id="ce" role="alert"></p>${ci.length ? `<ul class="lista">${ci.map(d => `<li><span>${Cap(day(d))}, cerrado</span><button class="mini" data-cerrar="${d}" aria-label="Volver a abrir ${day(d)}">Abrir</button></li>`).join('')}</ul>` : ''}
<h2>Cerrar por temporada</h2><p class="sub">No se podrá reservar hasta el día 1 del mes que elijas.</p><div class="inl"><div><label for="mes">¿Cuándo volvéis a abrir?</label><select class="field" id="mes">${ms.map(d => `<option value="${d}"${a?.desde == d ? ' selected' : ''}>${Cap(mes(d, 'es', 1))}</option>`).join('')}</select></div><button class="btn line" data-aviso="nTemp">Cerrar hasta entonces</button></div>
<h2>Escribir otro aviso</h2><p class="sub">Sale tal cual en todos los idiomas y se queda hasta que lo quites. Se puede seguir reservando.</p><div class="inl"><label class="sr" for="libre">Texto del aviso</label><input class="field" id="libre" maxlength="90" placeholder="Esta noche, música en directo" value="${a?.tipo == 'libre' ? esc(a.texto) : ''}"><button class="btn line" data-aviso="libre">Poner este aviso</button></div><p class="err" id="ae" role="alert"></p>`;
},
horario() {
  const c = horario(), op = (a, v) => a.map(x => `<option${x == v ? ' selected' : ''}>${x}</option>`).join(''), nm = v => `<option value="">Sin límite</option>${Array.from({ length: Math.max(40, v || 0) }, (_, i) => `<option${i + 1 == v ? ' selected' : ''}>${i + 1}</option>`).join('')}`, HC = tramo('11:00', '17:45', 15), HN = tramo('18:00', '23:30', 15);
  return cab('Horas y número de mesas', 'Cada reserva cuenta como una mesa. Al llegar al máximo, la web dice que esa hora está completa.') + `<form id="fh" novalidate>${c.comida.map((t, i) => `<fieldset><legend>Comida, ${i ? 'segundo' : 'primer'} turno</legend><div class="g3"><div><label for="ca${i}">Primera hora</label><select class="field" id="ca${i}"><option value="">No hay turno</option>${op(HC, t.horas[0])}</select></div><div><label for="cb${i}">Última hora</label><select class="field" id="cb${i}">${op(HC, t.horas.at(-1))}</select></div><div><label for="cm${i}">Mesas en total</label><select class="field" id="cm${i}">${nm(t.mesas)}</select></div></div></fieldset>`).join('')}
<fieldset><legend>Cena</legend><div class="g3"><div><label for="nd">Primera hora</label><select class="field" id="nd">${op(HN, c.cena.desde)}</select></div><div><label for="nh">Última hora</label><select class="field" id="nh">${op(HN, c.cena.hasta)}</select></div><div><label for="nm">Mesas a la vez</label><select class="field" id="nm">${nm(c.cena.mesas)}</select></div><div><label for="nc">Una hora nueva cada</label><select class="field" id="nc">${[15, 30, 60].map(n => `<option value="${n}"${n == c.cena.cada ? ' selected' : ''}>${n} minutos</option>`).join('')}</select></div></div></fieldset>
<fieldset><legend>Grupos grandes</legend><label for="gr">Que llamen por teléfono si son</label><select class="field" id="gr">${Array.from({ length: Math.max(39, c.grupo || 0) }, (_, i) => `<option value="${i + 2}"${i + 2 == (c.grupo ?? D.horario.grupo) ? ' selected' : ''}>${i + 2} personas o más</option>`).join('')}</select></fieldset><p class="err" id="he" role="alert"></p><button class="btn">Guardar las horas</button></form>`;
},
resenas() {
  const a = lasRes(), h = hoy(), ms = Array.from({ length: 36 }, (_, i) => new Date(Date.UTC(+h.slice(0, 4), +h.slice(5, 7) - 1 - i, 15)).toISOString().slice(0, 7));
  return cab('Reseñas de clientes', 'En la portada salen las tres primeras. Copia solo reseñas reales, sin cambiar lo que dicen.') + (a.map((q, i) => `<article class="res"><p lang="${esc(q.idioma)}"><strong>${esc(q.texto)}</strong></p><p class="tag">${esc(q.autor)}, ${mes(q.fecha, 'es', 1)}. ${esc(q.web)}${i > 2 ? '. No sale en la portada' : ''}</p><div class="cta">${i ? `<button class="mini" data-rsube="${i}" aria-label="Poner primera la reseña de ${esc(q.autor)}">Poner primera</button>` : ''}<button class="mini" data-rquita="${i}" aria-label="Quitar la reseña de ${esc(q.autor)}">Quitar</button></div></article>`).join('') || '<p class="advice">No hay ninguna. En la portada quedan solo los enlaces a Google y Tripadvisor.</p>') + `<form id="fr" class="box" novalidate><h2>Añadir una reseña</h2><div><label for="rt">Copia aquí lo que dice</label><textarea class="field" id="rt" rows="3" maxlength="200"></textarea></div><div><label for="ra">Nombre del cliente</label><input class="field" id="ra" maxlength="50" autocomplete="off"></div><div class="g3"><div><label for="rw">¿Dónde está?</label><select class="field" id="rw"><option>Google</option><option>Tripadvisor</option></select></div><div><label for="rf">¿De cuándo es?</label><select class="field" id="rf">${ms.map(m => `<option value="${m}">${Cap(mes(m, 'es', 1))}</option>`).join('')}</select></div><div><label for="ri">¿En qué idioma?</label><select class="field" id="ri">${CO.map((k, i) => `<option value="${k}">${LG[i]}</option>`).join('')}</select></div></div><p class="err" id="re" role="alert"></p><button class="btn">Añadir la reseña</button></form>`;
},
enlaces() {
  return cab('Código QR, carta en papel y enlaces') + `<h2>Para las mesas</h2><p class="sub">El cliente apunta con la cámara y se abre la carta en su idioma.</p><div class="cta"><a class="btn" href="../mesa/">Tarjetas con código QR</a><a class="btn line" href="../carta/?imprimir">Imprimir la carta</a></div><h2>Para Google e Instagram</h2><p class="sub">Pulsa «Copiar» y pégalo donde quieras.</p><ul class="lista">${[['Página web', 'web'], ['Carta', 'carta'], ['Reservas', 'reservas']].map(([t, k]) => `<li><span>${t}<small>${esc(D.enlaces[k])}</small></span><button class="mini" data-copiar="${esc(D.enlaces[k])}" aria-label="Copiar el enlace: ${t}">Copiar</button></li>`).join('')}</ul><h2>Fotos que harían falta</h2><ul class="todo"><li>La terraza al atardecer, con gente cenando.</li><li>Una mesa con arroz y cócteles, con el mar detrás.</li><li>Un primer plano de cada arroz y de los cócteles de la casa.</li><li>El equipo sirviendo o cocinando, con su permiso.</li></ul><p class="sub">Mejor tumbando el móvil, y enviadas como documento para que no pierdan calidad.</p>`;
},
visitas() {
  const s = get('paralia-stats', {}), li = o => o.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  return cab('Cuánta gente mira la web', 'En esta muestra solo se cuenta lo que haces tú en este dispositivo. En la web definitiva sumaría a todos los clientes, avisando en la política de privacidad.') + `<dl class="stats">${li([['Han abierto la portada', s.inicio || 0], ['Han mirado la carta', s.carta || 0], ['Han pedido mesa', s.reserva || 0], ['Han pulsado llamar', s.llamar || 0], ['Han pulsado cómo llegar', s.mapa || 0]])}</dl><h2>En qué idioma la leen</h2><dl class="stats">${li(CO.map((k, i) => [LG[i], s['idioma-' + k] || 0]))}</dl>`;
}
};
const pre = p => p == null ? 'según mercado' : eur(p) + ' €', norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const lista = f => `<div class="buscar"><label for="q">Busca por el nombre</label><input class="field" id="q" type="search" autocomplete="off" value="${esc(busca)}"></div><p class="sub" id="nada" hidden>No hay ninguno con ese nombre.</p>${D.menu.map((m, i) => m.g.map((g, j) => `<details class="fam" data-g="${i}-${j}"${abiertos.has(i + '-' + j) ? ' open' : ''}><summary>${esc(g.t)}${i == 1 && !/Cava|Champ/.test(g.t) ? ' (vinos)' : ''}</summary><ul class="lista">${g.p.map(p => `<li data-n="${esc(norm(p[1]))}"><span>${esc(p[1])}</span>${f(p)}</li>`).join('')}</ul></details>`).join('')).join('')}`;
const filtra = () => { const q = norm(busca.trim()); let n = 0; $$('.fam').forEach(g => { let k = 0; $$('li', g).forEach(l => { const y = l.dataset.n.includes(q); l.hidden = !y; k += y }); g.hidden = !k; n += k; g.open = q ? true : abiertos.has(g.dataset.g) }); $('#nada').hidden = !!n };

// Una reserva. En «Responder» lleva la pregunta; en el día, los datos y «Cambiar o cancelar».
function ficha(r, resumen, conHora) {
  const datos = `<p>${resumen ? `<b>${Cap(dd(r.dia))}, a las ${r.hora}</b><br>` : ''}${pers(+r.pax)}${r.tel || r.lang == 'es' ? '' : `. Habla ${esc(r.idioma)}`}</p>${r.arroz ? `<p>Encarga: ${esc(r.arroz)}</p>` : ''}${r.peticion ? `<p>Pide: ${esc(r.peticion)}</p>` : ''}${r.contacto ? `<p>${telf(r.contacto) ? `<a class="tf" href="${esc(telf(r.contacto))}">Llamar al ${esc(r.contacto)}</a>` : esc(r.contacto)}</p>` : ''}`;
  let pie = '', et = r.tel ? 'Apuntada por teléfono' : r.estado == 'nueva' ? 'Sin responder' : r.avisado ? 'Confirmada' : 'Falta avisar';
  if (resumen && r.estado == 'nueva') { const o = ocupa(r.dia, r.hora, r.id), ll = o.max != null && o.n >= o.max; pie = `<p class="oc${ll ? ' over' : ''}">A esa hora ${!o.n ? 'no tienes ninguna mesa' : 'tienes ' + (o.max == null ? mesas(o.n) : `${o.n} de ${mesas(o.max)}`)}${ll ? '. Está completo' : ''}.${cierres().includes(r.dia) ? ' Ese día está cerrado.' : ''}</p><p class="preg">¿Hay mesa?</p><div class="cta par"><button class="btn" data-r="si">Sí, hay mesa</button><button class="btn line" data-r="no">No hay mesa</button></div>` }
  else if (resumen) { const w = wa(r.contacto || ''); et = r.estado == 'si' ? 'Has dicho que sí' : 'Has dicho que no'; pie = `<p class="preg">Avisa a ${esc(r.nombre)}</p><p class="msg" lang="${r.lang}">${esc(resp(r))}</p>${r.ej ? '<p class="sub">Es una reserva inventada: con un cliente de verdad se abriría WhatsApp con este mensaje escrito.</p>' : w ? '<p class="sub">Se abre WhatsApp con el mensaje escrito. Solo tienes que darle a enviar.</p>' : '<p class="sub">Este número no parece un móvil: mejor llama.</p>'}<div class="cta par">${r.ej ? '<button class="btn" data-ya>Hacer como que aviso</button>' : `${w ? `<a class="btn" data-wa target="_blank" rel="noopener" href="https://wa.me/${w}?text=${encodeURIComponent(resp(r))}">Abrir WhatsApp</a>` : ''}<button class="btn line" data-ya>Ya le he avisado</button>`}</div><button class="lnk" data-r="nueva">Me he equivocado, volver atrás</button>` }
  else pie = `${r.estado == 'nueva' || !r.tel && !r.avisado ? `<div class="cta"><a class="btn" href="#responder">${r.estado == 'nueva' ? 'Responder' : 'Avisar al cliente'}</a></div>` : ''}<details><summary>Cambiar o cancelar</summary><div class="cta"><button class="mini" data-edita>Cambiar día, hora o personas</button><button class="mini" data-quitar>Cancelar la reserva</button></div></details>`;
  return `<article class="res" data-id="${r.id}"><div class="hd"><h3>${conHora ? r.hora + ' ' : ''}${esc(r.nombre)}</h3><span class="tag ${et == 'Sin responder' || et == 'Falta avisar' ? 'nueva' : ''}">${et}</span></div>${datos}${pie}</article>`;
}
// Hoja para sala y cocina
function hoja() {
  const v = all().filter(r => r.dia == dia && r.estado != 'no').sort((a, b) => a.hora < b.hora ? -1 : 1), cel = v.map(r => `<tr><td>${esc(r.hora)}</td><td>${esc(r.nombre)}${r.estado == 'nueva' ? ' (sin confirmar)' : ''}<br><small>${esc(r.contacto || '')}</small></td><td>${+r.pax}</td><td>${[r.arroz, r.peticion].filter(Boolean).map(esc).join('<br>')}</td><td></td></tr>`).join(''), ar = v.filter(r => r.arroz);
  let h = $('#hoja'); if (!h) { h = document.createElement('div'); h.id = 'hoja'; document.body.append(h) }
  h.innerHTML = `<h1>${esc(Cap(day(dia)))}</h1><p>${mesas(v.length)}, ${pers(v.reduce((n, r) => n + +r.pax, 0))}</p><table><thead><tr><th>Hora</th><th>Nombre</th><th>Pers.</th><th>Arroz y peticiones</th><th>Mesa</th></tr></thead><tbody>${cel}</tbody></table>${ar.length ? `<h2>Arroces para cocina</h2><table><tbody>${ar.map(r => `<tr><td>${esc(r.hora)}</td><td>${esc(r.arroz)}</td><td>${+r.pax} pers.</td><td>${esc(r.nombre)}</td></tr>`).join('')}</tbody></table>` : ''}`;
}
/* ---------- Navegación: cada pantalla tiene su dirección, así el botón «atrás» del móvil funciona ---------- */
let conserva = false; const donde = () => { const k = location.hash.slice(1); return V[k] ? k : 'inicio' };
const pinta = foco => { const k = donde(), y = scrollY; M.innerHTML = V[k](); if (k == 'apuntar') horas(edit?.hora); if (['acabado', 'precios'].includes(k) && busca) filtra(); scrollTo({ top: y, behavior: 'instant' }); if (foco) ($(foco) || $('h1', M)).focus({ preventScroll: true }) };
addEventListener('hashchange', () => { if (D_.open) D_.close(); const k = donde(); if (k != 'apuntar') edit = null; busca = ''; abiertos.clear(); if (!conserva) quitaToast(); conserva = false; pinta(); scrollTo({ top: 0, behavior: 'instant' }); $('h1', M).focus({ preventScroll: true }); document.title = $('h1', M).textContent + ' | Panel de Paralia' });
const letra = () => document.documentElement.style.fontSize = get('paralia-letra', 0) ? '122%' : '';

/* ---------- Apuntar ---------- */
const elDia = () => { const q = $('[name=qd]:checked').value; return q == 2 ? $('#td').value : mas(hoy(), +q) };
function horas(sel) {
  const d = elDia(), ts = bloques(horario()), v = d ? delDia(d).filter(r => r.id != edit?.id) : [], ci = cierres(), li = ts.map(t => ({ ...t, lleno: t.mesas != null && v.filter(r => t.horas.includes(r.hora)).length >= t.mesas }));
  if (sel && !ts.some(t => t.horas.includes(sel))) li.push({ servicio: min(sel) < 1080 ? 'comida' : 'cena', horas: [sel] });
  $('#otro').hidden = $('[name=qd]:checked').value != 2; $('#cual').textContent = d ? `${Cap(day(d))}${temp(d) ? '. Ese día estáis fuera de temporada' : ci.includes(d) ? '. Ese día está cerrado en la web' : ''}` : 'Elige la fecha';
  $('#ths').innerHTML = ['comida', 'cena'].map(s => { const a = li.filter(t => t.servicio == s); return a.length ? `<p class="lab2">${Cap(s)}</p><div class="opts">${a.flatMap(t => t.horas.map(h => { const c = ci.includes(d + ' ' + h); return `<label><input type="radio" name="th" value="${h}"${h == sel ? ' checked' : ''}${t.lleno || c ? ` data-ojo="${c ? 'cerrada' : 'completa'}"` : ''}><span>${h}${t.lleno || c ? `<small>${c ? 'cerrada' : 'completa'}</small>` : ''}</span></label>` })).join('')}</div>` : '' }).join('');
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.name == 'qd' || t.id == 'td') horas($('[name=th]:checked')?.value);
  else if (t.id == 'verdia' && t.value) { dia = t.value; pinta('#diaH') }
  else if (t.name == 'qp') { $('#pc').hidden = t.value != 'c'; $('#po').hidden = t.value == 'c' }
});
document.addEventListener('input', e => { if (e.target.id == 'q') { busca = e.target.value; filtra() } });
document.addEventListener('toggle', e => { const d = e.target, k = d.dataset?.g || (d.id == 'cerrar' && 'cerrar'); if (k && !busca) d.open ? abiertos.add(k) : abiertos.delete(k) }, true);
const falta = (caja, m, campo) => { $(caja).textContent = m; const c = $(campo); $$('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid')); if (c?.matches('.field')) c.setAttribute('aria-invalid', 'true'); c?.focus() };
const precio = s => { const t = s.trim().replace(/\s*€$/, '').replace(',', '.'); return /^\d{1,3}(\.\d{1,2})?$/.test(t) && +t > 0 ? +t : null };
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target.id;
  if (f == 'ftel') {
    const d = elDia(), n = $('#tn').value.trim(), h = $('[name=th]:checked'), pax = +$('#tp').textContent, arroz = $('#ta').value, c = $('#tc').value.trim();
    if (!d) return falta('#te', 'Falta la fecha.', '#td'); if (d < hoy()) return falta('#te', 'Ese día ya ha pasado.', '#td'); if (!h) return falta('#te', 'Falta elegir la hora.', '[name=th]'); if (!n) return falta('#te', 'Falta el nombre.', '#tn'); if (arroz && pax < 2) return falta('#te', 'Los arroces son para dos personas o más.', '#ta');
    const o = h.dataset.ojo; if (o && !(edit?.hora == h.value && edit?.dia == d) && !await pregunta(`Las ${h.value} ya están ${o}s`, `<p>¿La apuntas de todas formas?</p>`, 'Sí, apuntarla', 'No, elegir otra hora')) return;
    const x = { dia: d, hora: h.value, pax, nombre: n, contacto: c, arroz, peticion: $('#tq').value.trim() }, old = edit;
    dia = d; edit = null;
    hacer(old ? `Reserva cambiada: ${n}, ${dd(d)} a las ${x.hora}` : `Apuntada: ${n}, ${dd(d)} a las ${x.hora}, ${pers(pax)}`, () => { if (!old) return set('paralia-reservas', [{ id: Date.now(), lang: 'es', idioma: 'español', estado: 'si', tel: true, ...x }, ...all()]); const otra = ['dia', 'hora', 'pax', 'arroz'].some(k => old[k] != x[k]); guarda(old.id, { ...x, ...(old.arroz != arroz ? { arrozL: '' } : {}), ...(otra && !old.tel && old.estado == 'si' ? { avisado: false } : {}) }) }, 'reservas');
  } else if (f == 'fplato') {
    const c = $('[name=qp]:checked').value == 'c', id = c ? $('#pid').value : '', texto = c ? '' : $('#ptx').value.trim(), s = $('#ppr').value.trim(), p = s ? precio(s) : null;
    if (!id && !texto) return falta('#pe', c ? 'Falta elegir el plato.' : 'Falta escribir el plato.', c ? '#pid' : '#ptx'); if (s && p == null) return falta('#pe', 'Escribe el precio así: 18,50', '#ppr');
    hacer('Plato del día puesto', () => set('paralia-plato', { id: id || null, texto, precio: p, dia: hoy() }), null, 'h1'); scrollTo({ top: 0 });
  } else if (f == 'fh') {
    const n = q => $(q).value ? +$(q).value : null, comida = [0, 1].map(i => ({ a: $('#ca' + i).value, b: $('#cb' + i).value, mesas: n('#cm' + i) })), cena = { desde: $('#nd').value, hasta: $('#nh').value, cada: +$('#nc').value, mesas: n('#nm') }, i = comida.findIndex(t => t.a && min(t.b) < min(t.a));
    if (i >= 0) return falta('#he', 'En la comida, la última hora es anterior a la primera.', '#cb' + i); if (min(cena.hasta) < min(cena.desde)) return falta('#he', 'En la cena, la última hora es anterior a la primera.', '#nh');
    const ho = comida.map(t => ({ horas: t.a ? tramo(t.a, t.b, 15) : [], mesas: t.mesas })); if (ho[0].horas.some(h => ho[1].horas.includes(h))) return falta('#he', 'Los dos turnos de comida comparten alguna hora.', '#ca1');
    hacer('Horas guardadas', () => set('paralia-horario', { comida: ho, cena, grupo: n('#gr') }), null, 'h1'); scrollTo({ top: 0 });
  } else if (f == 'fr') {
    const texto = $('#rt').value.trim().replace(/\s+/g, ' '), autor = $('#ra').value.trim(); if (!texto) return falta('#re', 'Falta copiar lo que dice la reseña.', '#rt'); if (!autor) return falta('#re', 'Falta el nombre del cliente.', '#ra');
    hacer('Reseña añadida', () => set('paralia-resenas', [{ texto, autor, fecha: $('#rf').value, idioma: $('#ri').value, web: $('#rw').value }, ...lasRes()]), null, 'h1'); scrollTo({ top: 0 });
  } else if (f == 'fp') {
    const id = e.target.dataset.id, v = precio($('#np').value), c = get('paralia-carta', {}), b = PL[id][2], ya = c[id]?.p ?? b;
    if (v == null) return falta('#npe', 'Escribe el precio así: 18,50', '#np');
    // Un salto grande suele ser una coma olvidada
    if (ya && (v > ya * 1.6 || v < ya * .6) && $('#npe').dataset.v != v) { $('#npe').dataset.v = v; $('#npe').textContent = `Pasa de ${eur(ya)} € a ${eur(v)} €. Si está bien, pulsa otra vez.`; $('#fp .btn').textContent = `Sí, poner ${eur(v)} €`; return }
    D_.close(); ponPrecio(id, v === b ? null : v, `${PL[id][1]}: ahora ${eur(v)} €`);
  }
});
const ponPrecio = (id, v, m) => hacer(m, () => { const c = get('paralia-carta', {}), x = { ...c[id] }; if (v == null) delete x.p; else x.p = v; Object.keys(x).length ? c[id] = x : delete c[id]; set('paralia-carta', c) }, null, `.fam [data-precio="${id}"]`);
// Quitar un aviso de «hoy» vuelve a abrir el día si lo cerró el propio aviso
const quitar = () => { const a = aviso(); if (a?.cerro) set('paralia-cierres', cierres().filter(x => x != a.dia)); set('paralia-aviso', null) };
const yaHay = d => { const n = delDia(d).length; return n ? `<p><b>Ya tienes ${nres(n)} ${d == hoy() ? 'para hoy' : 'ese día'}.</b> No se cancelan solas: llama a esos clientes.</p>` : '' };

document.addEventListener('click', async e => {
  const w = e.target.closest('[data-wa]'); if (w) { const id = w.closest('.res').dataset.id; return setTimeout(() => hacer('WhatsApp abierto. No olvides darle a enviar', () => guarda(id, { avisado: true }), null, 'h1'), 300) }
  const b = e.target.closest('button'); if (!b || b.closest('dialog') && !b.dataset.base) return; const s = b.dataset, id = b.closest('.res')?.dataset.id, r = id && all().find(x => x.id == id);
  if (b.id == 'undo') { if (!antes) return; const a = antes; CLAVES.forEach(k => { if (a[k] == null) { delete mem[k]; try { localStorage.removeItem(k) } catch {} } else set(k, a[k]) }); antes = null; pinta('h1'); toast('Deshecho. Está como antes', false) }
  else if (s.r) { const no = { si: `Mesa confirmada para ${r.nombre}. Ahora avísale`, no: `Sin mesa para ${r.nombre}. Ahora avísale`, nueva: 'Vuelve a estar sin responder' }; hacer(no[s.r], () => guarda(id, { estado: s.r, avisado: false }), null, `.res[data-id="${id}"] .btn`) }
  else if ('ya' in s) hacer(`${r.nombre}: avisado`, () => guarda(id, { avisado: true }), null, 'h1')
  else if ('edita' in s) { edit = r; location.hash = 'apuntar' }
  else if ('quitar' in s) { if (await pregunta('¿Cancelar esta reserva?', `<p>${esc(r.nombre)}, ${dd(r.dia)} a las ${r.hora}, ${pers(+r.pax)}.</p>${r.tel ? '' : '<p>El cliente no recibe ningún aviso: tendrás que decírselo tú.</p>'}`, 'Sí, cancelarla', 'No, dejarla')) hacer('Reserva cancelada', () => set('paralia-reservas', all().filter(x => x.id != id)), null, '#diaH') }
  else if (s.ir) { dia = s.ir; pinta(`[data-ir="${dia}"]`); say(day(dia)) }
  else if ('apuntar' in s) { edit = null; location.hash = 'apuntar' }
  else if (s.pax) { const o = $('#tp'); o.textContent = Math.min(99, Math.max(1, +o.textContent + +s.pax)) }
  else if ('hoja' in s) { hoja(); print() }
  else if (s.cerrar) { const k = s.cerrar.split(','), c = cierres(), y = k.every(x => c.includes(x)), ent = s.cerrar.length == 10; if (!y && ent && !await pregunta(`¿Cerrar ${dd(s.cerrar)}?`, `<p>En la web no se podrá reservar.</p>${yaHay(s.cerrar)}`, 'Sí, cerrar el día')) return; hacer(y ? 'Abierto otra vez' : ent ? 'Día cerrado' : 'Hora cerrada', () => { if (y) { set('paralia-cierres', c.filter(x => !k.includes(x))); const a = aviso(); if (ent && a?.dia == s.cerrar) set('paralia-aviso', null) } else set('paralia-cierres', [...new Set([...c, ...k])]) }, null, `[data-cerrar="${s.cerrar}"]`) }
  else if ('cierradia' in s) { const d = $('#cd').value; if (!d || d < hoy()) return falta('#ce', d ? 'Ese día ya ha pasado.' : 'Elige primero el día.', '#cd'); if (await pregunta(`¿Cerrar ${dd(d)}?`, `<p>En la web no se podrá reservar.</p>${yaHay(d)}`, 'Sí, cerrar el día')) hacer('Día cerrado', () => set('paralia-cierres', [...new Set([...cierres(), d])]), null, 'h1') }
  else if (s.aviso) {
    const k = s.aviso, h = hoy(), v = { tipo: k }; let t = '¿Poner este aviso?', p = '', si = 'Sí, ponerlo';
    if (k == 'libre') { v.texto = $('#libre').value.trim(); if (!v.texto) return falta('#ae', 'Falta escribir el aviso.', '#libre') }
    else if (k == 'nTemp') { v.desde = $('#mes').value; const n = all().filter(r => r.dia >= h && r.dia < v.desde && r.estado != 'no').length; p = `<p>No se podrá reservar hasta el 1 de ${mes(v.desde)}.</p>${n ? `<p><b>Ya tienes ${nres(n)} antes de esa fecha.</b> No se cancelan solas.</p>` : ''}` }
    else { v.dia = h; p = `<p>Hoy no se podrá reservar en la web. Mañana se quita solo.</p>${k == 'nLleno' ? '' : yaHay(h)}` }
    if (await pregunta(t, `<p class="gr">«${esc(txAviso(v))}»</p>${p}`, si)) { hacer('Aviso puesto. Ya sale en la web', () => { quitar(); if (v.dia && !cierres().includes(h)) { v.cerro = true; set('paralia-cierres', [...cierres(), h]) } set('paralia-aviso', v) }, null, 'h1'); scrollTo({ top: 0 }) }
  }
  else if ('noaviso' in s) hacer('Aviso quitado', quitar, null, 'h1')
  else if ('noplato' in s) hacer('Plato del día quitado', () => set('paralia-plato', null), null, 'h1')
  else if (s.off) { const k = s.off, c = get('paralia-carta', {}), y = c[k]?.off; hacer(`${PL[k][1]}: ${y ? 'vuelve a haber' : 'acabado'}`, () => { const x = { ...c[k] }; if (y) delete x.off; else x.off = true; Object.keys(x).length ? c[k] = x : delete c[k]; set('paralia-carta', c) }, null, `[data-off="${k}"]`) }
  else if (s.precio) { const k = s.precio, x = get('paralia-carta', {})[k]?.p, b0 = PL[k][2]; D_.innerHTML = `<form id="fp" data-id="${k}" novalidate><h2 id="dlgT">${esc(PL[k][1])}</h2><p>Precio de ahora: ${pre(x ?? b0)}</p><div><label for="np">Precio nuevo</label><input class="field corto" id="np" inputmode="decimal" autocomplete="off" placeholder="18,50"></div><p class="err" id="npe" role="alert"></p><div class="dcta"><button class="btn">Guardar el precio</button><button type="button" class="btn line" data-base="no">No cambiar nada</button>${x != null ? `<button type="button" class="lnk" data-base="${k}">Volver al precio de antes, ${pre(b0)}</button>` : ''}</div></form>`; D_.onclose = null; D_.showModal(); $('#np').focus() }
  else if (s.base) { D_.close(); if (s.base != 'no') ponPrecio(s.base, null, `${PL[s.base][1]}: vuelve a ${pre(PL[s.base][2])}`) }
  else if (s.rquita) { if (await pregunta('¿Quitar esta reseña?', `<p>«${esc(lasRes()[s.rquita].texto)}»</p>`, 'Sí, quitarla', 'No, dejarla')) hacer('Reseña quitada', () => set('paralia-resenas', lasRes().filter((_, i) => i != s.rquita)), null, 'h1') }
  else if (s.rsube) { hacer('Reseña puesta la primera', () => { const a = [...lasRes()]; a.unshift(...a.splice(+s.rsube, 1)); set('paralia-resenas', a) }, null, 'h1'); scrollTo({ top: 0 }) }
  else if ('letra' in s) { set('paralia-letra', get('paralia-letra', 0) ? 0 : 1); letra(); pinta('[data-letra]'); $('[data-letra]').scrollIntoView({ block: 'center', behavior: 'instant' }) }
  else if ('ej' in s) {
    if (all().some(x => x.ej)) return hacer('Reservas inventadas quitadas', () => set('paralia-reservas', all().filter(x => !x.ej)), null, '[data-ej]');
    const h = hoy(), ts = bloques(horario()), H = [ts[0].horas[0], ts[Math.min(1, ts.length - 1)].horas.at(-1), ts.at(-1).horas[0], ts.at(-1).horas[0]], n = Date.now();
    hacer('Hay 4 reservas inventadas. Prueba a responder', () => set('paralia-reservas', [...[['Ejemplo 1', 4, 'de', 'alemán', 'Paella marinera', 'Paella mit Fisch und Meeresfrüchten', 'junto al mar, si es posible', 'nueva'], ['Ejemplo 2', 3, 'es', 'español', '', '', 'trona para un bebé', 'nueva'], ['Ejemplo 3', 6, 'fr', 'francés', 'Arroz negro', 'Riz noir', '', 'si'], ['Ejemplo 4', 2, 'en', 'inglés', '', '', '', 'si']].map(([nombre, pax, lang, idioma, arroz, arrozL, peticion, estado], i) => ({ id: n + i, dia: h, hora: H[i], pax, nombre, contacto: '', ej: true, peticion, arroz, arrozL, lang, idioma, estado, avisado: estado == 'si' })), ...all()]), null, 'h1'); scrollTo({ top: 0 })
  }
  else if ('borrar' in s) { if (await pregunta('¿Dejar la muestra como al principio?', '<p>Se borran las reservas, los avisos, los precios y todo lo que has cambiado en este dispositivo.</p>', 'Sí, borrar todo')) { hacer('Muestra como al principio', () => CLAVES.forEach(k => { delete mem[k]; try { localStorage.removeItem(k) } catch {} }), null, 'h1'); scrollTo({ top: 0 }) } }
  else if (s.copiar) { try { await navigator.clipboard.writeText(s.copiar); b.textContent = 'Copiado'; say('Copiado') } catch { const g = document.createRange(); g.selectNodeContents($('small', b.parentNode)); getSelection().removeAllRanges(); getSelection().addRange(g); b.textContent = 'Seleccionado' } setTimeout(() => b.textContent = 'Copiar', 1800) }
});
// Si la web está abierta en otra pestaña, el panel se actualiza solo
addEventListener('storage', e => { if (!CLAVES.includes(e.key) || e.key == 'paralia-stats') return; quitaToast(); if (['inicio', 'reservas', 'responder'].includes(donde()) && !D_.open) pinta() });
letra(); pinta();
})();
