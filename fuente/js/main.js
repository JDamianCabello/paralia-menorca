/* Paralia: comportamiento de la página. Sin librerías. */
(() => {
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
  if (D.demo) { track(document.body.className == 'home' ? 'inicio' : 'carta'); track('idioma-' + D.lang); on(document, 'click', e => { const h = e.target.closest('a')?.getAttribute('href') || ''; if (h.startsWith('tel:')) track('llamar'); else if (h.includes('/maps/dir')) track('mapa') }) }

  // QR de las mesas: abre la carta en el idioma del móvil
  if (new URLSearchParams(location.search).has('mesa')) { const l = (navigator.languages || [navigator.language]).map(x => x.slice(0, 2)).find(x => D.cartas[x]) || 'en'; if (l != D.lang) return location.replace(D.raiz + D.cartas[l]) }

  // Idioma: cerrar con Escape o al pulsar fuera
  const lang = $('.lang');
  on(document, 'click', e => { if (!lang.contains(e.target)) lang.open = false; if (e.target.matches('dialog')) e.target.close(); const c = e.target.closest('[data-close]'); c?.closest('dialog').close() });
  on(document, 'keydown', e => { if (e.key == 'Escape' && lang.open) { lang.open = false; $('summary', lang).focus() } });

  // Aviso del restaurante (panel)
  const notice = () => { const el = $('#notice'); if (!el) return; const a = store.get('paralia-aviso'), n = madrid().day; let m = '';
    if (a?.tipo == 'nTemp') { if (n < a.desde) m = t('nTemp', { m: new Intl.DateTimeFormat(loc, { month: 'long', timeZone: 'UTC' }).format(new Date(a.desde + 'T12:00Z')) }) } else if (a?.tipo == 'libre') m = a.texto; else if (a && a.dia == n && D.t[a.tipo]) m = t(a.tipo);
    el.hidden = !m; if (el.textContent != m) el.textContent = m };
  if (D.demo) { notice(); on(window, 'storage', notice); on(window, 'pageshow', e => e.persisted && location.reload()) }

  // Cabecera y parallax (solo portada y atardecer)
  const hero = $('.hero'), hd = $('header'), hi = $('.hero>img'), band = $('.band'), bi = $('.band>img'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  if (hero) { let q = 0; const go = () => { q = 0; const y = scrollY, H = innerHeight, b = band.getBoundingClientRect(), top = hero.offsetTop; hd.classList.toggle('solid', y > top + hero.offsetHeight - 70); if (calm.matches) return; if (y < top + hero.offsetHeight) hi.style.transform = `translate3d(0,${Math.max(0, y - top) * .22}px,0)`; if (b.bottom > 0 && b.top < H) { const m = b.height * .11; bi.style.transform = `translate3d(0,${Math.max(-m, Math.min(m, (H / 2 - b.top - b.height / 2) * .12))}px,0)` } }, ask = () => { q ||= requestAnimationFrame(go) }; on(window, 'scroll', ask, { passive: true }); on(window, 'resize', ask); go(); $('#sunset').textContent = t('sunToday', { t: sunset(madrid().day) }) }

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
    const meal = () => f.meal.value, err = (id, m) => { $('#e-' + id).textContent = m || ''; const c = id == 'slot' ? null : $('#' + id); if (c) m ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid') };
    const slots = () => { const v = date.value, s = v ? sunset(v) : '', keep = $('input:checked', box)?.value, a = !v || shut(v) ? [] : hrs(meal()).filter(x => ok(x.hora) && !shutT(v, x.hora)), best = s && a.filter(x => !lleno(v, x) && mins(s) - mins(x.hora) >= 0 && mins(s) - mins(x.hora) <= 60).pop();
      box.innerHTML = a.map(x => { const no = lleno(v, x); return `<label><input type="radio" name="slot" value="${x.hora}"${no ? ' disabled' : x.hora == keep ? ' checked' : ''}><span>${x.hora}${no ? `<small>${t('full')}</small>` : x == best ? `<small>${t('sunTag')}</small>` : ''}</span></label>` }).join('') || `<p style="grid-column:1/-1">${v ? t(shut(v) ? 'dayClosed' : 'noSlots') : ''}</p>`; $('#sunline').textContent = s ? t('sunDay', { t: s }) : '' };
    const n = madrid(), usable = (d, m) => !shut(d) && hrs(m).some(x => (d > n.day || mins(x.hora) > n.min) && !shutT(d, x.hora)); let d0 = n.day;
    for (let i = 0; i < 366 && !usable(d0, 'comida') && !usable(d0, 'cena'); i++) d0 = next(d0);
    date.min = n.day; date.value = d0; if (!usable(d0, 'comida')) f.meal.value = 'cena';
    // Arroces apagados en el panel
    const chg = D.demo && store.get('paralia-carta') || {}, rice = $('#rice'); $$('option', rice).forEach(o => { if (chg[o.dataset.id]?.off) o.remove() });
    on(rice, 'change', () => err('rice')); if (D.demo) on(window, 'storage', () => slots());
    slots(); on(date, 'change', () => { err('date'); slots() }); $$('[name=meal]').forEach(m => on(m, 'change', slots)); on(box, 'change', () => err('slot')); ['name', 'contact'].forEach(i => on($('#' + i), 'input', () => err(i)));
    $$('[data-pax]').forEach(b => on(b, 'click', () => { pax = Math.min(R.maxPersonas, Math.max(1, pax + +b.dataset.pax)); out.textContent = pax; err('rice') }));
    on(f, 'submit', e => {
      e.preventDefault(); const slot = $('input:checked', box)?.value, nm = $('#name').value.trim(), ct = $('#contact').value.trim(), v = date.value;
      const okC = /^\+?[\d\s().-]+$/.test(ct) && ct.replace(/\D/g, '').length >= 9;
      const bad = []; const chk = (id, good, m) => { err(id, good ? '' : m); if (!good) bad.push(id) };
      chk('date', v && v >= madrid().day, t('eDate')); chk('slot', slot && ok(slot) && !hrs(meal()).some(x => x.hora == slot && lleno(v, x)), t('eTime')); chk('rice', !rice.value || pax > 1, t('riceMin')); chk('name', nm, t('eName')); chk('contact', okC, t('eContact'));
      if (bad.includes('rice')) $('#riceBox').open = true;
      if (bad.length) { if (bad.includes('slot') && slot) slots(); (bad[0] == 'slot' ? $('input', box) || $('[name=meal]') : $('#' + bad[0])).focus(); return }
      const day = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(v + 'T12:00Z')), rq = $('#req').value;
      const msg = `Hola, me gustaría reservar mesa en Paralia.\nDía: ${day}\nHora: ${slot}\nPersonas: ${pax}\nNombre: ${nm}\nTeléfono: ${ct}${rice.value ? '\nArroz por encargo: ' + rice.value : ''}${rq ? '\nPetición: ' + rq : ''}\nIdioma del cliente: ${D.idiomaEs}`;
      const url = R.canal == 'whatsapp' && R.whatsapp ? `https://wa.me/${R.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}` : R.canal == 'correo' && R.correo ? `mailto:${R.correo}?subject=${encodeURIComponent('Solicitud de reserva: ' + day + ', ' + slot)}&body=${encodeURIComponent(msg.replace(/\n/g, '\r\n'))}` : '';
      if (D.demo) { const a = store.get('paralia-reservas') || []; a.unshift({ id: Date.now(), dia: v, hora: slot, pax, nombre: nm, contacto: ct, peticion: rq, arroz: rice.value, arrozL: rice.value ? rice.selectedOptions[0].textContent : '', lang: D.lang, idioma: D.idiomaEs, estado: 'nueva' }); store.set('paralia-reservas', a.slice(0, 30)); track('reserva') }
      const dl = $('#done'); dl.innerHTML = `<h2 id="doneH">${t('doneH')}</h2><p>${t(url ? 'doneReal' : 'doneDemo')}</p><p class="msg" lang="es">${esc(msg)}</p><div class="cta">${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${t('sendMsg')}</a>` : ''}${D.demo && !url ? `<a class="btn" href="${D.raiz}panel/">${t('seePanel')}</a>` : ''}<button class="btn line" data-close>${t('close')}</button></div>`; dl.showModal(); slots();
    });
  }

  // Carta: tipos, categorías, buscador y lista
  const list = $('#carta-lista');
  if (list) {
    const kinds = $$('.kind'), btns = $$('[data-kind]'), se = $('#search'), cats = $$('.cats a'), dish = $$('.dish'); let kind = 'comida', io;
    const ch = D.demo && store.get('paralia-carta') || {}; let any = 0;
    dish.forEach(d => { const c = ch[d.dataset.id]; if (!c) return; any = 1; if (c.p != null) { d.dataset.p = c.p; const s = $('.price small', d), pp = 'pp' in d.dataset; $('.price', d).innerHTML = eur(c.p) + (pp && s ? s.outerHTML : '') } if (c.off) { d.classList.add('off'); $('.rnd', d).remove(); $('.txt', d).insertAdjacentHTML('beforeend', `<small class="wait">${t('soldOut')}</small>`) } });
    if (any) $('#local').hidden = false;
    dish.forEach(d => d._s = norm($('.txt', d).textContent + ' ' + $('b', d).dataset.es));
    const mark = id => cats.forEach(a => { const y = a.hash == '#' + id; if (y != a.hasAttribute('aria-current')) { y ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (y) a.parentNode.scrollTo({ left: a.offsetLeft - 60, behavior: calm.matches ? 'auto' : 'smooth' }) } });
    const show = () => { const q = norm(se.value.trim()).split(/\s+/).filter(Boolean); let n = 0; dish.forEach(d => { const y = q.every(w => d._s.includes(w)); d.hidden = !y; n += y });
      $$('.group').forEach(g => g.hidden = !$('.dish:not([hidden])', g)); kinds.forEach(k => k.hidden = q.length ? !$('.dish:not([hidden])', k) : k.id != kind);
      btns.forEach(b => b.setAttribute('aria-pressed', !q.length && b.dataset.kind == kind)); cats.forEach(a => a.hidden = !!q.length || a.dataset.k != kind); $('.cats').hidden = !!q.length;
      $('#found').textContent = q.length ? n ? t('found', { n }) : t('noRes') : ''; const g = $$('.group', $('#' + kind))[0]; if (!q.length) mark(g.id) };
    on(se, 'input', () => { show(); const y = $('.tools').offsetTop; if (scrollY > y) scrollTo({ top: list.offsetTop - 170, behavior: 'auto' }) });
    btns.forEach(b => on(b, 'click', () => { kind = b.dataset.kind; se.value = ''; show(); if (scrollY > list.offsetTop - 200) scrollTo({ top: list.offsetTop - 190, behavior: 'auto' }) }));
    on(window, 'scroll', () => { io ||= requestAnimationFrame(() => { io = 0; if (se.value) return; const lim = $('.tools').getBoundingClientRect().bottom + 60; let cur; $$('.group', $('#' + kind)).forEach(g => { if (!cur || g.getBoundingClientRect().top < lim) cur = g }); mark(cur.id) }) }, { passive: true });
    cats.forEach(a => on(a, 'click', () => mark(a.hash.slice(1))));
    window.paraliaGoto = h => { const g = h && document.getElementById(h); if (g && g.closest('.kind')) { kind = g.closest('.kind').id; se.value = ''; show(); g.scrollIntoView({ behavior: 'auto' }); mark(h); return true } };
    show(); if (location.hash) paraliaGoto(location.hash.slice(1)); if (new URLSearchParams(location.search).has('imprimir')) setTimeout(() => print(), 600);

    const item = Object.fromEntries(dish.map(d => { const b = $('b', d); return [d.dataset.id, { es: b.dataset.es, n: b.textContent, p: d.dataset.p === '' ? null : +d.dataset.p, pp: 'pp' in d.dataset, d }] }));
    const sel = new Map((store.get('paralia-lista') || []).filter(([k, v]) => item[k] && !item[k].d.classList.contains('off') && v > 0)), mine = $('#mine'), dl = $('#pick');
    const sync = () => { let n = 0; sel.forEach(v => n += v); mine.hidden = !n; mine.textContent = `${t('pick')} (${n})`; dish.forEach(d => { const q = sel.get(d.dataset.id), b = $('.rnd', d); if (!b) return; b.classList.toggle('on', !!q); b.textContent = q || '+' }); store.set('paralia-lista', [...sel]) };
    const draw = () => { let tot = 0, psm = 0; const rows = [...sel].map(([k, q]) => { const x = item[k]; x.p == null ? psm = 1 : tot += x.p * q; return `<div class="row"><div><b lang="es">${esc(x.es)}</b>${x.n != x.es ? `<small>${esc(x.n)}</small>` : ''}${x.p == null ? '' : `<small>${eur(x.p)}${x.pp ? ' ' + t('ppFull') : ''}</small>`}</div><div class="step"><button class="rnd" data-k="${k}" data-d="-1" aria-label="−1 ${esc(x.n)}">−</button><output>${q}</output><button class="rnd" data-k="${k}" data-d="1" aria-label="+1 ${esc(x.n)}">+</button></div></div>` }).join('');
      dl.innerHTML = `<h2 id="pickH" tabindex="-1">${t('pick')}</h2><p>${t(sel.size ? 'pickHelp' : 'empty')}</p>${rows}${sel.size ? `<p class="total"><span>${t('total')}</span><span>${eur(tot)}</span></p>${psm ? `<p>${t('plusPsm')}</p>` : ''}` : ''}<p class="sr" role="status" id="live"></p><div class="cta"><button class="btn" data-close>${t('close')}</button>${sel.size ? `<button class="btn line" data-clear>${t('clear')}</button>` : ''}</div>`; return eur(tot) };
    on(list, 'click', e => { const b = e.target.closest('.rnd'); if (!b) return; const k = b.closest('.dish').dataset.id, x = item[k]; sel.set(k, sel.has(k) ? sel.get(k) + 1 : x.pp ? 2 : 1); sync() });
    on(mine, 'click', () => { draw(); dl.showModal() });
    on(dl, 'click', e => { const b = e.target.closest('button'); if (!b) return; if ('clear' in b.dataset) { sel.clear(); sync(); draw(); $('#pickH').focus() } else if (b.dataset.k) { const { k, d } = b.dataset, q = sel.get(k) + +d; q < (item[k].pp ? 2 : 1) ? sel.delete(k) : sel.set(k, q); sync(); const tot = draw(); ($(`[data-k="${k}"][data-d="${d}"]`, dl) || $('#pickH')).focus(); $('#live').textContent = `${sel.get(k) || 0} × ${item[k].n}. ${t('total')}: ${tot}` } });
    sync();
  }
};
if (document.getElementById('datos')) paraliaInit();
})();
