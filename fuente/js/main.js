/* Paralia: comportamiento de la página. Sin librerías. */
(() => {
const yo = document.currentScript.src;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
const madrid = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date).map(x => [x.type, x.value])); return { day: `${p.year}-${p.month}-${p.day}`, min: p.hour * 60 + +p.minute } };
const mins = s => +s.slice(0, 2) * 60 + +s.slice(3);
// Puesta de sol astronómica en Cala Blanca (NOAA simplificado)
const sunset = ds => { const r = Math.PI / 180, n = Math.round(Date.parse(ds + 'T12:00:00Z') / 864e5 + 2440587.5 - 2451545), l = n - 3.8351 / 360, M = (357.5291 + .98560028 * l) % 360, C = 1.9148 * Math.sin(M * r) + .02 * Math.sin(2 * M * r) + .0003 * Math.sin(3 * M * r), q = (M + C + 282.9372) % 360, tr = 2451545 + l + .0053 * Math.sin(M * r) - .0069 * Math.sin(2 * q * r), d = Math.asin(Math.sin(q * r) * Math.sin(23.44 * r)), h = Math.acos((Math.sin(-.833 * r) - Math.sin(39.9676 * r) * Math.sin(d)) / (Math.cos(39.9676 * r) * Math.cos(d))) / r; return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' }).format(new Date((tr + h / 360 - 2440587.5) * 864e5)) };
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const track = k => { const s = store.get('paralia-stats') || {}; s[k] = (s[k] || 0) + 1; store.set('paralia-stats', s) };
let stop;

window.paraliaInit = () => {
  stop?.abort(); stop = new AbortController();
  const on = (el, ev, fn, o = {}) => el?.addEventListener(ev, fn, { ...o, signal: stop.signal });
  document.documentElement.classList.add('js');
  const D = JSON.parse($('#datos').textContent), t = (k, o = {}) => D.t[k].replace(/\{(\w)\}/g, (_, x) => o[x]);
  const loc = D.lang == 'en' ? 'en-GB' : D.lang, eur = n => new Intl.NumberFormat(loc, { style: 'currency', currency: 'EUR' }).format(n);

  // Demo: visitas y clics contados solo en este dispositivo
  if (D.demo) { track({ home: 'inicio', arroz: 'arroces' }[document.body.className] || 'carta'); track('idioma-' + D.lang); on(document, 'click', e => { const h = e.target.closest('a')?.getAttribute('href') || ''; if (h.startsWith('tel:')) track('llamar'); else if (h.includes('/maps/dir')) track('mapa') }) }

  // QR de las mesas: abre la carta en el idioma del móvil
  if (new URLSearchParams(location.search).has('mesa')) { const l = (navigator.languages || [navigator.language]).map(x => x.slice(0, 2)).find(x => D.cartas[x]) || 'en'; if (l != D.lang) return location.replace(D.raiz + D.cartas[l]) }

  // Cambio de idioma: misma sección, categoría, búsqueda y datos del formulario. Se guardan solo hasta que carga la otra página.
  const PASO = 'paralia-paso', campos = ['date', 'name', 'contact', 'rice', 'req'];
  let paso = null; try { paso = JSON.parse(sessionStorage.getItem(PASO)); sessionStorage.removeItem(PASO) } catch {}
  if (paso && Date.now() - paso.t > 20000) paso = null;
  $$('.lang li a').forEach(a => on(a, 'click', () => {
    const lista = $('#carta-lista'), line = lista ? 60 + $('.tools').offsetHeight + 60 : 140, vis = $$(lista ? '.kind:not([hidden]) .group:not([hidden])' : 'main>section[id]:not([hidden])'); let cur = null;
    vis.forEach(e => { if (e.getBoundingClientRect().top <= line) cur = e });
    const f = $('#form'), sel = lista && $('.cats [aria-current]')?.hash.slice(1), id = cur?.id || (lista && $('[data-kind][aria-pressed=true]')?.dataset.kind != 'comida' && !$('#search').value ? sel : '') || '';
    const b = cur?.getBoundingClientRect(), g = { t: Date.now(), id: cur?.id, r: b ? (line - b.top) / b.height : 0, line, q: $('#search')?.value, fa: window.paraliaFiltro?.() };
    if (f) { g.f = Object.fromEntries(campos.map(k => [k, $('#' + k).value])); g.f.meal = f.meal.value; g.f.slot = $('#slots input:checked')?.value; g.f.pax = +$('#pax').textContent; g.f.ab = $$('.extra').map(x => x.open) }
    try { sessionStorage.setItem(PASO, JSON.stringify(g)) } catch {}
    a.href = a.href.split('#')[0] + (id && !g.q ? '#' + id : '');
  }));
  const volver = () => { const e = paso?.id && document.getElementById(paso.id); if (!e || e.hidden) return; const b = e.getBoundingClientRect(); scrollTo({ top: scrollY + b.top + b.height * paso.r - paso.line, behavior: 'instant' }) };
  if (paso) { requestAnimationFrame(volver); on(window, 'load', () => setTimeout(volver, 0), { once: true }) }

  // Idioma: cerrar con Escape o al pulsar fuera
  const lang = $('.lang');
  on(document, 'click', e => { if (!lang.contains(e.target)) lang.open = false; if (e.target.matches('dialog')) e.target.close(); const c = e.target.closest('[data-close]'); c?.closest('dialog').close() });
  on(document, 'keydown', e => { if (e.key == 'Escape' && lang.open) { lang.open = false; $('summary', lang).focus() } });

  // Aviso del restaurante (panel)
  const notice = () => { const el = $('#notice'); if (!el) return; const a = store.get('paralia-aviso'), n = madrid().day; let m = '';
    if (a?.tipo == 'nTemp') { if (n < a.desde) m = t('nTemp', { m: new Intl.DateTimeFormat(loc, { month: 'long', timeZone: 'UTC' }).format(new Date(a.desde + 'T12:00Z')) }) } else if (a?.tipo == 'libre') m = a.texto; else if (a && a.dia == n && D.t[a.tipo]) m = t(a.tipo);
    el.hidden = !m; if (el.textContent != m) el.textContent = m };
  // Plato del día (panel): si es de la carta sale traducido
  const today = () => { const el = $('#today'); if (!el) return; const p = store.get('paralia-plato'), x = p?.id && D.platos[p.id], off = p?.id && store.get('paralia-carta')?.[p.id]?.off, y = p && p.dia == madrid().day && !off && (x || p.texto); el.hidden = !y; if (!y) return el.textContent = '';
    const pr = p.precio ?? (x ? store.get('paralia-carta')?.[p.id]?.p ?? x[1] : null); el.innerHTML = `<p>${t('todayH')}</p><h2>${esc(x ? x[0] : p.texto)}</h2>${pr != null ? `<p class="pr">${eur(pr)}${x && x[2] ? ' ' + esc(x[2]) : ''}</p>` : ''}` };
  // Reseñas puestas desde el panel (salen las tres primeras)
  const revs = () => { const el = $('#quotes'), a = store.get('paralia-resenas'); if (!el || !a) return; el.innerHTML = a.slice(0, 3).map(q => `<figure><blockquote lang="${esc(q.idioma)}">${esc(q.texto)}</blockquote><figcaption>${esc(q.autor)}, ${new Intl.DateTimeFormat(loc, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(q.fecha + '-15'))}. ${esc(q.web)}</figcaption></figure>`).join(''); el.hidden = $('#revFrom').hidden = !a.length };
  if (D.demo) { revs(); on(window, 'storage', revs); today(); on(window, 'storage', today); notice(); on(window, 'storage', notice); on(window, 'pageshow', e => e.persisted && location.reload()) }

  // Cabecera y parallax (solo portada y atardecer)
  const hero = $('.hero'), hd = $('header'), hi = $('.hero>img'), band = $('.band'), bi = $('.band>img'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  if (hero) { let q = 0; const go = () => { q = 0; const y = scrollY, H = innerHeight, b = band.getBoundingClientRect(), top = hero.offsetTop; hd.classList.toggle('solid', y > top + hero.offsetHeight - 70); if (calm.matches) return; if (y < top + hero.offsetHeight) hi.style.transform = `translate3d(0,${Math.max(0, y - top) * .22}px,0)`; if (b.bottom > 0 && b.top < H) { const m = b.height * .11; bi.style.transform = `translate3d(0,${Math.max(-m, Math.min(m, (H / 2 - b.top - b.height / 2) * .12))}px,0)` } }, ask = () => { q ||= requestAnimationFrame(go) }; on(window, 'scroll', ask, { passive: true }); on(window, 'resize', ask); go(); $('#sunset').textContent = t('sunToday', { t: sunset(madrid().day) }) }

  // Ondas de agua en la foto: se cargan al final y solo si el movimiento está permitido
  if (hero && !calm.matches && !navigator.connection?.saveData) { const src = yo.replace(/main\.js.*$/, 'agua.js'), pon = () => setTimeout(() => { const s = document.createElement('script'); s.src = src; document.head.append(s) }, 200); document.readyState == 'complete' ? pon() : on(window, 'load', pon) }

  // Fotos ampliables
  const zs = $$('[data-zoom]'), zd = $('#zoom');
  if (zd) { let i = 0; const draw = d => { i = (i + d + zs.length) % zs.length; const m = $('img', zs[i]); zd.innerHTML = `<img src="${m.src}" alt="${esc(m.alt)}"><div class="zbar"><button class="rnd" data-z="-1" aria-label="${t('prev')}">‹</button><button class="btn line" data-close>${t('close')}</button><button class="rnd" data-z="1" aria-label="${t('next')}">›</button></div>` };
    zs.forEach((z, k) => on(z, 'click', () => { i = k; draw(0); zd.showModal(); $('[data-close]', zd).focus() }));
    on(zd, 'click', e => { const b = e.target.closest('[data-z]'); if (b) { const d = b.dataset.z; draw(+d); $(`[data-z="${d}"]`, zd).focus() } });
    on(zd, 'keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { draw(d); $(`[data-z="${d}"]`, zd).focus() } }) }

  // Reserva
  const f = $('#form');
  if (f) {
    const R = D.reservas, date = $('#date'), out = $('#pax'), box = $('#slots'); let pax = 2;
    const next = d => new Date(Date.parse(d + 'T12:00Z') + 864e5).toISOString().slice(0, 10), ok = s => { const n = madrid(); return date.value > n.day || date.value == n.day && mins(s) > n.min };
    // Bloques: en comida, un turno puede tener varias horas; en cena, cada hora es un bloque. Una reserva ocupa una mesa.
    const bloques = c => { const out = c.comida.filter(t => t.horas.length).map((t, i) => ({ servicio: 'comida', nombre: ['Primer turno', 'Segundo turno'][i] || `Turno ${i + 1}`, horas: t.horas, mesas: t.mesas })), m = h => +h.slice(0, 2) * 60 + +h.slice(3); for (let x = m(c.cena.desde); x <= m(c.cena.hasta); x += c.cena.cada) out.push({ servicio: 'cena', nombre: '', horas: [`${x / 60 | 0}:${String(x % 60).padStart(2, '0')}`], mesas: c.cena.mesas }); return out };
    const hrs = m => bloques(D.demo && store.get('paralia-horario') || R).filter(b => b.servicio == m).flatMap(b => b.horas.map(hora => ({ hora, b })));
    // Días y turnos cerrados, y mesas ocupadas (en la demo, según las reservas de este dispositivo)
    const shut = d => { if (!D.demo) return false; const a = store.get('paralia-aviso'); return (store.get('paralia-cierres') || []).includes(d) || a?.tipo == 'nTemp' && d < a.desde }, shutT = (d, h) => D.demo && (store.get('paralia-cierres') || []).includes(d + ' ' + h);
    const lleno = (d, { b }) => b.mesas != null && D.demo && (store.get('paralia-reservas') || []).filter(r => r.dia == d && b.horas.includes(r.hora) && r.estado != 'no').length >= b.mesas;
    const conf = () => D.demo && store.get('paralia-horario') || R, G = () => conf().grupo ?? R.grupoDesde;
    const meal = () => f.meal.value, err = (id, m) => { $('#e-' + id).textContent = m || ''; const c = id == 'slot' ? null : $('#' + id); if (c) m ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid') };
    const slots = () => { const v = date.value, s = v ? sunset(v) : '', keep = $('input:checked', box)?.value, a = !v || shut(v) ? [] : hrs(meal()).filter(x => ok(x.hora) && !shutT(v, x.hora)), best = s && a.filter(x => !lleno(v, x) && mins(s) - mins(x.hora) >= 0 && mins(s) - mins(x.hora) <= 60).pop();
      box.innerHTML = a.map(x => { const no = lleno(v, x); if (no) return `<button type="button" class="lleno" data-lleno="${x.hora}">${x.hora}<small>${t('full')}</small></button>`; return `<label><input type="radio" name="slot" value="${x.hora}"${x.hora == keep ? ' checked' : ''}><span>${x.hora}${x == best ? `<small>${t('sunTag')}</small>` : ''}</span></label>` }).join('') || `<p style="grid-column:1/-1">${v ? t(shut(v) ? 'dayClosed' : 'noSlots') : ''}</p>`; $('#sunline').textContent = s ? t('sunDay', { t: s }) : ''; $('#sug').hidden = true };
    // Hora completa: ofrecer la libre anterior y la siguiente
    on(box, 'click', e => { const h = e.target.closest('[data-lleno]')?.dataset.lleno; if (!h) return; const fr = $$('input', box).map(i => i.value), o = [fr.filter(x => x < h).pop(), fr.find(x => x > h)].filter(Boolean), el = $('#sug'); el.innerHTML = `<p>${t(o.length ? 'sug' : 'sugNo', { h })}</p>${o.map(x => `<button type="button" class="btn line" data-h="${x}">${x}</button>`).join('')}`; el.hidden = false });
    on($('#sug'), 'click', e => { const h = e.target.closest('[data-h]')?.dataset.h; if (!h) return; const i = $(`input[value="${h}"]`, box); if (i) { i.checked = true; i.focus() } err('slot'); $('#sug').hidden = true });
    const grupo = () => { const g = G(), y = pax >= g; $('#grp').hidden = !y; $('#rest').hidden = y; $('#grpT').textContent = y ? t('group', { n: g }) : ''; $('[data-pax="1"]').disabled = y };
    const n = madrid(), usable = (d, m) => !shut(d) && hrs(m).some(x => (d > n.day || mins(x.hora) > n.min) && !shutT(d, x.hora)); let d0 = n.day;
    for (let i = 0; i < 366 && !usable(d0, 'comida') && !usable(d0, 'cena'); i++) d0 = next(d0);
    date.min = n.day; date.value = d0; if (!usable(d0, 'comida')) f.meal.value = 'cena';
    // Arroces apagados en el panel
    const chg = D.demo && store.get('paralia-carta') || {}, rice = $('#rice'); $$('option', rice).forEach(o => { if (chg[o.dataset.id]?.off) o.remove() });
    on(rice, 'change', () => err('rice')); if (D.demo) on(window, 'storage', () => { slots(); pax = Math.min(G(), pax); out.textContent = pax; grupo() });
    slots(); on(date, 'change', () => { err('date'); slots() }); $$('[name=meal]').forEach(m => on(m, 'change', slots)); on(box, 'change', () => { err('slot'); $('#sug').hidden = true }); ['name', 'contact'].forEach(i => on($('#' + i), 'input', () => err(i)));
    if (paso?.f) { const v = paso.f; if (v.date >= n.day) date.value = v.date; f.meal.value = v.meal; ['name', 'contact', 'rice', 'req'].forEach(k => { $('#' + k).value = v[k] }); if (rice.selectedIndex < 0) rice.value = ''; $$('.extra').forEach((x, i) => { x.open = !!v.ab[i] }); pax = Math.min(G(), Math.max(1, v.pax || 2)); out.textContent = pax; slots(); const o = v.slot && $(`input[value="${v.slot}"]`, box); if (o) o.checked = true; grupo() }
    // Botón del atardecer: solo si ese día hay cenas antes de la puesta de sol
    const sb = $('#sunBtn'), hoySol = mins(sunset(date.value)) >= mins(hrs('cena')[0]?.hora || '23:59'); if (hoySol) { sb.textContent = t('sunBtn'); on(sb, 'click', () => { f.meal.value = 'cena'; slots() }) }
    $$('[data-pax]').forEach(b => on(b, 'click', () => { pax = Math.min(G(), Math.max(1, pax + +b.dataset.pax)); out.textContent = pax; err('rice'); grupo() }));
    on(f, 'submit', e => {
      e.preventDefault(); if (pax >= G()) return; const slot = $('input:checked', box)?.value, nm = $('#name').value.trim(), ct = $('#contact').value.trim(), v = date.value;
      const okC = /^\+?[\d\s().-]+$/.test(ct) && ct.replace(/\D/g, '').length >= 9;
      const bad = []; const chk = (id, good, m) => { err(id, good ? '' : m); if (!good) bad.push(id) };
      chk('date', v && v >= madrid().day, t('eDate')); chk('slot', slot && ok(slot) && !hrs(meal()).some(x => x.hora == slot && lleno(v, x)), t('eTime')); chk('rice', !rice.value || pax > 1, t('riceMin')); chk('name', nm, t('eName')); chk('contact', okC, t('eContact'));
      if (bad.includes('rice')) $('#riceBox').open = true;
      if (bad.length) { if (bad.includes('slot') && slot) slots(); (bad[0] == 'slot' ? $('input', box) || $('[name=meal]') : $('#' + bad[0])).focus(); return }
      const day = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(v + 'T12:00Z')), rq = $('#req').value;
      const msg = `Hola, me gustaría reservar mesa en Paralia.\nDía: ${day}\nHora: ${slot}\nPersonas: ${pax}\nNombre: ${nm}\nTeléfono: ${ct}${rice.value ? '\nArroz por encargo: ' + rice.value : ''}${rq ? '\nPetición: ' + rq : ''}\nIdioma del cliente: ${D.idiomaEs}`;
      const url = R.canal == 'whatsapp' && R.whatsapp ? `https://wa.me/${R.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}` : R.canal == 'correo' && R.correo ? `mailto:${R.correo}?subject=${encodeURIComponent('Solicitud de reserva: ' + day + ', ' + slot)}&body=${encodeURIComponent(msg.replace(/\n/g, '\r\n'))}` : '';
      if (D.demo) { const a = store.get('paralia-reservas') || []; a.unshift({ id: Date.now(), dia: v, hora: slot, pax, nombre: nm, contacto: ct, peticion: rq, arroz: rice.value, arrozL: rice.value ? rice.selectedOptions[0].textContent : '', lang: D.lang, idioma: D.idiomaEs, estado: 'nueva' }); store.set('paralia-reservas', a.slice(0, 30)); track('reserva') }
      const dl = $('#done'); dl.innerHTML = `<h2 id="doneH">${t('doneH')}</h2><p>${t(url ? 'doneReal' : 'doneDemo')}</p><p class="msg" lang="es">${esc(msg)}</p><div class="cta">${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${t('sendMsg')}</a>` : ''}${D.demo && !url ? `<a class="btn" href="${D.raiz}panel/">${t('seePanel')}</a>` : ''}<button class="btn line" data-cal>${t('cal')}</button><button class="quiet lnk" data-close>${t('close')}</button></div>`; on($('[data-cal]', dl), 'click', () => ics(v, slot, pax)); dl.showModal(); slots();
    });
  }

  // Archivo de calendario, con la hora de Menorca pasada a UTC
  function ics(d, h, n) {
    const u = Date.parse(`${d}T${h}:00Z`), p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(u)).map(x => [x.type, x.value])), ini = 2 * u - Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);
    const z = x => new Date(x).toISOString().replace(/[-:]|\.\d{3}/g, ''), q = x => x.replace(/([\\,;])/g, '\\$1');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Paralia//Web//ES', 'BEGIN:VEVENT', `UID:${Date.now()}@paralia`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(ini)}`, `DTEND:${z(ini + 54e5)}`, 'STATUS:TENTATIVE', `SUMMARY:${q(t('calT'))}`, `DESCRIPTION:${n} pers. +34 971 38 51 10`, 'LOCATION:Paralia\\, Av. de la Platja\\, 07769 Cala Blanca\\, Menorca', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' })); a.download = 'paralia.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  // Carta: tipos, categorías, buscador y lista
  const list = $('#carta-lista');
  if (list) {
    const kinds = $$('.kind'), btns = $$('[data-kind]'), se = $('#search'), cats = $$('.cats a'), dish = $$('.dish'); let kind = 'comida', io; const act = new Set(paso?.fa || []); window.paraliaFiltro = () => [...act];
    const ch = D.demo && store.get('paralia-carta') || {}; let any = 0;
    dish.forEach(d => { const c = ch[d.dataset.id]; if (!c) return; any = 1; if (c.p != null) { d.dataset.p = c.p; const s = $('.price small', d), pp = 'pp' in d.dataset; $('.price', d).innerHTML = eur(c.p) + (pp && s ? s.outerHTML : '') } if (c.off) { d.classList.add('off'); $('.rnd', d).remove(); $('.txt', d).insertAdjacentHTML('beforeend', `<small class="wait">${t('soldOut')}</small>`) } });
    if (any) $('#local').hidden = false;
    dish.forEach(d => d._s = norm($('.txt', d).textContent + ' ' + $('b', d).dataset.es));
    const mark = id => cats.forEach(a => { const y = a.hash == '#' + id; if (y != a.hasAttribute('aria-current')) { y ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (y) a.parentNode.scrollTo({ left: a.offsetLeft - 60, behavior: calm.matches ? 'auto' : 'smooth' }) } });
    // Filtro de alérgenos: quita lo que lo lleva, lo que puede llevarlo y lo que no indica nada. No se guarda en el dispositivo.
    dish.forEach(d => { const s = k => (d.dataset[k] || '').split(' ').filter(Boolean); d._a = s('a'); d._y = s('y'); d._t = s('t'); d._nd = d.dataset.a === '' });
    const veto = d => act.size > 0 && (d._nd || [...d._a, ...d._y, ...d._t].some(x => act.has(x))), lf = a => new Intl.ListFormat(loc).format(a.map(x => D.al[x])), ORD = 'GLHFKPCMJSZEOU'.split('');
    const cuenta = () => { const c = $$('.dish', $('#comida')), q = c.filter(veto).length; return t('fR', { a: lf(ORD.filter(x => act.has(x))), n: c.length - q, q }) };
    const show = () => { const q = norm(se.value.trim()).split(/\s+/).filter(Boolean); let n = 0; dish.forEach(d => { const y = q.every(w => d._s.includes(w)) && !veto(d); d.hidden = !y; n += y });
      $$('.group').forEach(g => g.hidden = !$('.dish:not([hidden])', g)); kinds.forEach(k => k.hidden = q.length ? !$('.dish:not([hidden])', k) : k.id != kind);
      btns.forEach(b => b.setAttribute('aria-pressed', !q.length && b.dataset.kind == kind)); cats.forEach(a => a.hidden = !!q.length || a.dataset.k != kind || $(a.hash).hidden); $('.cats').hidden = !!q.length;
      $('#found').textContent = q.length ? n ? t('found', { n }) : t('noRes') : ''; const g = $('.group:not([hidden])', $('#' + kind)); if (!q.length && g) mark(g.id);
      const fb = $('#filB'), fx = $('#filtro'); fb.textContent = t('alT') + (act.size ? ` (${act.size})` : ''); fb.classList.toggle('line', !act.size); fx.hidden = !act.size; if ($('#today')) $('#today').classList.toggle('fuera', !!act.size);
      fx.innerHTML = act.size ? `<p><strong>${esc(cuenta())}</strong></p>${!q.length && !g ? `<p>${t('fN')}</p>` : ''}${q.length || kind != 'comida' ? `<p>${t('fD')}</p>` : ''}<p>${t('fG')}</p><button type="button" class="btn line" data-nofil>${t('fQ')}</button>` : '' };
    on(se, 'input', () => { show(); if (scrollY > list.offsetTop - 160) scrollTo({ top: list.offsetTop - 170, behavior: 'auto' }) });
    btns.forEach(b => on(b, 'click', () => { kind = b.dataset.kind; se.value = ''; show(); if (scrollY > list.offsetTop - 200) scrollTo({ top: list.offsetTop - 190, behavior: 'auto' }) }));
    on(window, 'scroll', () => { io ||= requestAnimationFrame(() => { io = 0; if (se.value) return; const lim = 60 + $('.tools').offsetHeight + 60; let cur; $$('.group:not([hidden])', $('#' + kind)).forEach(g => { if (!cur || g.getBoundingClientRect().top < lim) cur = g }); if (cur) mark(cur.id) }) }, { passive: true });
    cats.forEach(a => on(a, 'click', () => mark(a.hash.slice(1))));
    window.paraliaGoto = h => { const g = h && document.getElementById(h); if (g && g.closest('.kind')) { kind = g.closest('.kind').id; se.value = ''; show(); g.scrollIntoView({ behavior: 'auto' }); mark(h); return true } };
    show(); if (location.hash) paraliaGoto(location.hash.slice(1)); if (paso?.q) { se.value = paso.q; show() }
    // En móvil, el buscador se esconde bajo la cabecera al bajar y vuelve al subir. No cambia la altura, así que no hay saltos.
    { const tl = $('.tools'), sb = $('.tools .wrap>div'); let y0 = scrollY; const fija = () => { const m = innerWidth < 900; tl.style.setProperty('--hide', (m ? sb.offsetHeight + 8 : 0) + 'px') }; fija(); on(window, 'resize', fija);
      on(window, 'scroll', () => { const y = scrollY, d = y - y0; if (Math.abs(d) < 8) return; y0 = y; tl.classList.toggle('corta', d > 0 && y > list.offsetTop - 180 && !act.size && !se.value && document.activeElement != se) }, { passive: true }); on(se, 'focus', () => tl.classList.remove('corta')) } if (new URLSearchParams(location.search).has('imprimir')) setTimeout(() => print(), 600);

    const item = Object.fromEntries(dish.map(d => { const b = $('b', d); return [d.dataset.id, { es: b.dataset.es, n: b.textContent, p: d.dataset.p === '' ? null : +d.dataset.p, pp: 'pp' in d.dataset, d }] }));
    const sel = new Map((store.get('paralia-lista') || []).filter(([k, v]) => item[k] && !item[k].d.classList.contains('off') && v > 0)), mine = $('#mine'), dl = $('#pick');
    const sync = () => { let n = 0; sel.forEach(v => n += v); mine.hidden = !n; mine.textContent = `${t('pick')} (${n})`; dish.forEach(d => { const q = sel.get(d.dataset.id), b = $('.rnd', d); if (!b) return; b.classList.toggle('on', !!q); b.textContent = q || '+' }); store.set('paralia-lista', [...sel]) };
    const draw = () => { let tot = 0, psm = 0; const rows = [...sel].map(([k, q]) => { const x = item[k]; x.p == null ? psm = 1 : tot += x.p * q; return `<div class="row"><div><b lang="es">${esc(x.es)}</b>${x.n != x.es ? `<small>${esc(x.n)}</small>` : ''}${x.p == null ? '' : `<small>${eur(x.p)}${x.pp ? ' ' + t('ppFull') : ''}</small>`}</div><div class="step"><button class="rnd" data-k="${k}" data-d="-1" aria-label="−1 ${esc(x.n)}">−</button><output>${q}</output><button class="rnd" data-k="${k}" data-d="1" aria-label="+1 ${esc(x.n)}">+</button></div></div>` }).join('');
      dl.innerHTML = `<h2 id="pickH" tabindex="-1">${t('pick')}</h2><p>${t(sel.size ? 'pickHelp' : 'empty')}</p>${rows}${sel.size ? `<p class="total"><span>${t('total')}</span><span>${eur(tot)}</span></p>${psm ? `<p>${t('plusPsm')}</p>` : ''}` : ''}<p class="sr" role="status" id="live"></p><div class="cta"><button class="btn" data-close>${t('close')}</button>${sel.size ? `<button class="btn line" data-clear>${t('clear')}</button>` : ''}</div>`; return eur(tot) };
    on(list, 'click', e => { const b = e.target.closest('.rnd'); if (!b) return; const k = b.closest('.dish').dataset.id, x = item[k]; sel.set(k, sel.has(k) ? sel.get(k) + 1 : x.pp ? 2 : 1); sync() });
    on(mine, 'click', () => { draw(); dl.showModal() });
    on(dl, 'click', e => { const b = e.target.closest('button'); if (!b) return; if ('clear' in b.dataset) { sel.clear(); sync(); draw(); $('#pickH').focus() } else if (b.dataset.k) { const { k, d } = b.dataset, q = sel.get(k) + +d; q < (item[k].pp ? 2 : 1) ? sel.delete(k) : sel.set(k, q); sync(); const tot = draw(); ($(`[data-k="${k}"][data-d="${d}"]`, dl) || $('#pickH')).focus(); $('#live').textContent = `${sel.get(k) || 0} × ${item[k].n}. ${t('total')}: ${tot}` } });
    sync();

    // Ficha del plato
    const fd = $('#fic'), suma = k => { const x = item[k]; sel.set(k, sel.has(k) ? sel.get(k) + 1 : x.pp ? 2 : 1); sync() };
    const ficha = k => { const x = item[k], d = x.d, im = $('.ver img', d), de = $('.txt small:not(.wait)', d), ing = d.closest('#cocteles') && de ? de.textContent : '', q = sel.get(k), li = (h, a) => a.length ? `<div><dt>${h}</dt><dd>${esc(lf(a))}</dd></div>` : '';
      fd.innerHTML = `<div class="fimg">${im ? `<img src="${im.src.replace('-p.webp', '.webp')}" alt="${esc(x.n)}" width="400" height="400">` : $('.ver', d).innerHTML}</div><div class="ftxt">${im && !('fo' in d.dataset) ? '' : `<p class="mini">${t(im ? 'ficFoto' : 'ficIlu')}</p>`}<h2 id="ficH" tabindex="-1">${esc(x.n)}</h2>${x.n != x.es ? `<p class="soft" lang="es">${esc(x.es)}</p>` : ''}<div class="fpr">${$('.price', d).innerHTML}</div>${D.fichas[k] ? `<p>${esc(D.fichas[k])}</p>` : ''}${ing ? `<p>${esc(ing)}</p>` : ''}<h3>${t('alT')}</h3><dl class="fal">${li(t('contains'), d._a)}${li(t('alPc'), d._y)}${li(t('alTr'), d._t.filter(a => !d._a.includes(a) && !d._y.includes(a)))}</dl>${d._a.length ? '' : `<p>${t('noAl')}.</p>`}<p class="soft">${t('alAv')}</p>${D.fichas[k] && D.ejemplo.includes(k) ? `<p class="mini">${t('ficEj')}</p>` : ''}<div class="cta">${d.classList.contains('off') ? `<p class="wait">${t('soldOut')}</p>` : `<button class="btn" data-mas="${k}">${q ? t('inL', { n: q }) + ' +' : t('addB')}</button>`}<button class="btn line" data-close>${t('close')}</button></div></div>` };
    on(list, 'click', e => { if (e.target.closest('.rnd,a')) return; const d = e.target.closest('.dish'); if (!d || !$('.ver', d) || !e.target.closest('.ver,.txt') || String(getSelection())) return; ficha(d.dataset.id); fd.showModal(); fd.scrollTop = 0; $('#ficH').focus() });
    on(fd, 'click', e => { const b = e.target.closest('[data-mas]'); if (b) { const k = b.dataset.mas; suma(k); b.textContent = t('inL', { n: sel.get(k) }) + ' +' } });

    // Ventana del filtro
    const fl = $('#fil'), chip = (k, h) => `<button type="button" class="chip" data-al="${k}" aria-pressed="${[...k].every(x => act.has(x))}">${h}</button>`;
    const pint = foco => { fl.innerHTML = `<h2 id="filH" tabindex="-1">${t('fH')}</h2><p>${t('fP')}</p><div class="chips">${chip('CM', `<b>${t('fM')}</b><small>${t('fMs')}</small>`)}${ORD.map(k => chip(k, esc(D.al[k]))).join('')}</div><p class="mini">${t('fG')}</p><div class="cta"><p class="fres" role="status">${act.size ? esc(cuenta()) : ''}</p><button class="btn" data-close>${t('fV')}</button>${act.size ? `<button class="btn line" data-nofil>${t('fQ')}</button>` : ''}</div>`; if (foco) $(`[data-al="${foco}"]`, fl)?.focus() };
    const sinFiltro = () => { act.clear(); show() };
    on($('#filB'), 'click', () => { pint(); fl.showModal(); $('#filH').focus() });
    on(fl, 'click', e => { const b = e.target.closest('button'); if (!b) return; if ('nofil' in b.dataset) { sinFiltro(); pint(); $('#filH').focus() } else if (b.dataset.al) { const k = b.dataset.al, y = b.getAttribute('aria-pressed') == 'true'; [...k].forEach(x => y ? act.delete(x) : act.add(x)); show(); const s = fl.scrollTop; pint(k); fl.scrollTop = s } });
    on(fl, 'close', () => { if (act.size) scrollTo({ top: list.offsetTop - $('.tools').offsetHeight - 64, behavior: 'auto' }) });
    on($('#filtro'), 'click', e => { if (e.target.closest('[data-nofil]')) { sinFiltro(); $('#filB').focus() } });
  }
};
if (document.getElementById('datos')) paraliaInit();
})();
