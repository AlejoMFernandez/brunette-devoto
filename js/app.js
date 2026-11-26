// Brunette · mostrador de antojos — demo web

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const fmt = n => (n == null ? 'Consultar' : '$ ' + n.toLocaleString('es-AR'));
const WA_MOSTRADOR = '5491162216639';
const celu = () => innerWidth < 700;

/* tamaños reales de los recortes (para width/height y que nada salte) */
const TAM = { budin: [520, 377], copitos: [520, 182], croissant: [520, 448], danesa: [455, 520], lemon: [520, 433], macarons: [520, 519], matilda: [520, 432], miga: [520, 452], pavlova: [520, 482], scons: [520, 398], rollchoc: [520, 396], pandulce: [520, 452], empanadas: [520, 323], tarta: [520, 408], bowl: [520, 520], cookie: [520, 520] };

/* ---------- aviso ---------- */
let tAviso;
function aviso(txt) { const a = $('.aviso'); a.textContent = txt; a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => (a.hidden = true), 2800); }

/* ---------- abierto / cerrado ---------- */
const ahoraMin = () => {
  const p = new Intl.DateTimeFormat('es-AR', { hour: 'numeric', minute: 'numeric', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' }).formatToParts(new Date());
  return Number(p.find(x => x.type === 'hour').value) % 24 * 60 + Number(p.find(x => x.type === 'minute').value);
};
const hhmm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
function estadoTexto(desde, hasta) {
  const m = ahoraMin();
  if (m >= desde && m < hasta) return { abierto: true, txt: `Abierto ahora · hasta las ${hhmm(hasta)} hs` };
  return { abierto: false, txt: `Cerrado · abre a las ${hhmm(desde)} hs` };
}
(() => {
  const e = estadoTexto(450, 1200);
  const el = $('[data-estado-general]');
  el.textContent = e.abierto ? 'Abierto hoy hasta las 20:00 hs' : 'Cerrado · abre a las 7:30 hs';
  if (!e.abierto) $('.vitrina-hero .estado__punto').classList.add('off');
})();

/* ================= VIDRIERA ================= */
// k = id del producto en la carta del kit (null = no está en la carta: se consulta)
const VITRINA = [
  [
    { id: 'matilda', k: 'torta-matilda', nom: 'Torta Matilda', cat: 'Tortas · precio por porción', desc: 'Chocolate, dulce de leche y merengue. La torta entera, por encargo.', h: 96 },
    { id: 'lemon', k: 'lemon-pie', nom: 'Lemon pie', cat: 'Tortas · precio por porción', desc: 'Crema de limón y merengue italiano quemado.', h: 64 },
    { id: 'pavlova', k: null, nom: 'Pavlova', cat: 'Para eventos · por encargo', desc: 'Merengue, crema y frutos rojos frescos. Mini o grande.', h: 74, d: 1 },
    { id: 'budin', k: 'budin-choc', nom: 'Budín de chocolate', cat: 'Dulces · la porción', desc: 'Con chips de chocolate. También de limón y chía.', h: 50 },
    { id: 'copitos', k: null, nom: 'Copitos', cat: 'Para eventos · por encargo', desc: 'Tiramisú, lemon, chocotorta y frutos rojos, en vasito.', h: 34, d: 1 },
  ],
  [
    { id: 'croissant', k: 'croissant-jyq', nom: 'Croissant de jamón y queso', cat: 'Salados', desc: 'Croissant de manteca relleno, tibio.', h: 52 },
    { id: 'miga', k: null, nom: 'Sándwiches de miga', cat: 'Para eventos · por encargo', desc: 'Los de siempre, por docena para tu evento.', h: 60, d: 1 },
    { id: 'danesa', k: 'danesa', nom: 'Danesa', cat: 'Dulces', desc: 'Hojaldre de manteca. Consultá los rellenos del día.', h: 54 },
    { id: 'scons', k: 'scon-queso', nom: 'Scon de queso', cat: 'Salados', desc: 'Con dip de queso crema y ciboulette.', h: 54, d: 1 },
    { id: 'rollchoc', k: 'roll-canela', nom: 'Roll de canela', cat: 'Facturas', desc: 'Masa de manteca enrollada con canela y glaseado.', h: 56 },
  ],
];
const ficha = $('.ficha');
let activo = null, kit = null, productos = [];
const PRECIO0 = { 'torta-matilda': 15000, 'lemon-pie': 9500, 'budin-choc': 5600, 'croissant-jyq': 7300, 'danesa': 6400, 'scon-queso': 7800, 'roll-canela': 6100 };
const precioDe = k => { if (!k) return null; if (!productos.length) return PRECIO0[k] ?? null; return productos.find(p => p.id === k)?.precio ?? null; };

$$('.estante').forEach((est, i) => {
  VITRINA[i].forEach((p, k) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'prod' + (p.d ? ' prod--d' : '');
    b.dataset.v = p.id;
    b.style.setProperty('--h', p.h); b.style.setProperty('--d', i * 5 + k);
    const [w, h] = TAM[p.id];
    b.innerHTML = `<img src="img/p-${p.id}.webp" alt="" width="${w}" height="${h}" decoding="async"><span class="prod__precio"></span>`;
    b.addEventListener('click', () => abrirFicha(p, b));
    est.append(b);
  });
});
function pintarVidriera() {
  VITRINA.flat().forEach(p => {
    const b = $(`.prod[data-v="${p.id}"]`); const pr = precioDe(p.k);
    $('.prod__precio', b).textContent = pr == null ? 'Por encargo' : fmt(pr);
    b.setAttribute('aria-label', `${p.nom}, ${pr == null ? 'por encargo' : fmt(pr)}`);
  });
}
pintarVidriera();
function abrirFicha(p, b) {
  if (activo === b) return cerrarFicha();
  activo?.classList.remove('activo'); activo = b; b.classList.add('activo');
  const pr = precioDe(p.k);
  $('.ficha__cat', ficha).textContent = p.cat;
  $('.ficha__nom', ficha).textContent = p.nom;
  $('.ficha__desc', ficha).textContent = p.desc;
  $('.ficha__precio', ficha).textContent = pr == null ? 'Por encargo' : fmt(pr);
  const acc = $('.ficha__accion', ficha);
  if (p.k && pr != null) {
    acc.innerHTML = `<button class="mas" type="button" aria-label="Sumar ${p.nom} a tus antojos">+</button>`;
    $('.mas', acc).addEventListener('click', e => {
      if (!kit?.carrito) return;
      kit.carrito.agregar(p.k, 1, { origen: e.currentTarget });
      e.currentTarget.classList.remove('suma'); void e.currentTarget.offsetWidth; e.currentTarget.classList.add('suma');
      aviso(`${p.nom} sumado a tus antojos`);
      setTimeout(cerrarFicha, 380);
    });
  } else {
    const txt = encodeURIComponent(`¡Hola Brunette! Quería consultar por ${p.nom.toLowerCase()}.`);
    acc.innerHTML = `<a class="ficha__wa" href="https://wa.me/${WA_MOSTRADOR}?text=${txt}" target="_blank" rel="noopener">Consultar</a>`;
  }
  ficha.hidden = false; ficha.style.animation = 'none'; void ficha.offsetWidth; ficha.style.animation = '';
  html.classList.add('pop-abierto');
}
function cerrarFicha() { activo?.classList.remove('activo'); activo = null; ficha.hidden = true; html.classList.remove('pop-abierto'); }
$('.ficha__x').addEventListener('click', cerrarFicha);
document.addEventListener('pointerdown', e => { if (!ficha.hidden && !e.target.closest('.ficha,.prod')) cerrarFicha(); });

/* ================= CAJA CON MOÑO ================= */
const CAJA = [
  { id: 'croissant', k: 'croissant-jyq', nom: 'Croissant J&Q', largo: 'Croissant relleno con jamón y queso' },
  { id: 'danesa', k: 'danesa', nom: 'Danesa', largo: 'Danesa' },
  { id: 'rollchoc', k: 'roll-canela', nom: 'Roll de canela', largo: 'Roll de canela' },
  { id: 'budin', k: 'budin-choc', nom: 'Budín', largo: 'Budín de chocolate con chips (porción)' },
  { id: 'scons', k: 'scon-queso', nom: 'Scon de queso', largo: 'Scon de queso con dip de queso crema' },
];
const caja = $('[data-caja]');
const huecosEl = $('.caja__huecos');
const elegidos = [];
const MAX = 6;
const byId = id => CAJA.find(p => p.id === id);
const precioCaja = id => precioDe(byId(id).k) ?? 0;
for (let i = 0; i < MAX; i++) { const d = document.createElement('div'); d.className = 'hueco'; d.innerHTML = `<span>${i + 1}</span>`; huecosEl.append(d); }
const bandeja = $('.bandeja');
CAJA.forEach(p => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('role', 'listitem'); b.dataset.c = p.id;
  const [w, h] = TAM[p.id];
  b.innerHTML = `<span class="chip__foto"><img src="img/p-${p.id}.webp" alt="" width="${w}" height="${h}" loading="lazy" decoding="async"></span><span class="chip__nom">${p.nom}</span><span class="chip__precio"></span>`;
  b.addEventListener('click', () => sumarCaja(p.id));
  bandeja.append(b);
});
function pintarChips() {
  CAJA.forEach(p => {
    const b = $(`.chip[data-c="${p.id}"]`); const pr = precioDe(p.k);
    $('.chip__precio', b).textContent = fmt(pr);
    b.title = p.largo; b.setAttribute('aria-label', `Sumar ${p.largo} a la caja, ${fmt(pr)}`);
  });
}
(function puntilla() {
  const svg = $('.caja__puntilla'); const W = 300, H = 200, r = 5; let c = '';
  for (let x = r; x <= W - r; x += r * 2) c += `<circle cx="${x}" cy="${r}" r="${r}"/><circle cx="${x}" cy="${H - r}" r="${r}"/>`;
  for (let y = r * 3; y <= H - r * 3; y += r * 2) c += `<circle cx="${r}" cy="${y}" r="${r}"/><circle cx="${W - r}" cy="${y}" r="${r}"/>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none');
  svg.innerHTML = `<g fill="#F4EEE3">${c}</g><rect x="${r}" y="${r}" width="${W - r * 2}" height="${H - r * 2}" fill="#F7F2E9"/>`;
})();
const btnCerrar = $('[data-cerrar]');
function pintarCaja(animarUltimo) {
  $$('.hueco', huecosEl).forEach((h, i) => {
    const id = elegidos[i];
    h.classList.toggle('lleno', !!id);
    if (!id) { h.innerHTML = `<span>${i + 1}</span>`; h.dataset.id = ''; return; }
    const nueva = animarUltimo && i === elegidos.length - 1;
    if (h.dataset.id === id && !nueva) return;
    const [w, hh] = TAM[id];
    h.innerHTML = `<img src="img/p-${id}.webp" width="${w}" height="${hh}" alt=""${nueva ? ' class="cae"' : ''}><button type="button" aria-label="Sacar ${byId(id).largo} de la caja"></button>`;
    $('button', h).addEventListener('click', () => sacarCaja(i));
    h.dataset.id = id;
  });
  const total = elegidos.reduce((s, id) => s + precioCaja(id), 0);
  $('[data-cuenta]').textContent = `${elegidos.length} de ${MAX}`;
  $('[data-total]').textContent = fmt(total);
  const et = $('.etiqueta'); et.classList.remove('salta'); void et.offsetWidth; et.classList.add('salta');
  const cerrada = caja.classList.contains('cerrada');
  btnCerrar.disabled = elegidos.length < 2 && !cerrada;
  $$('.chip').forEach(c => (c.disabled = elegidos.length >= MAX || cerrada));
}
function sumarCaja(id) { if (elegidos.length >= MAX || caja.classList.contains('cerrada')) return; elegidos.push(id); pintarCaja(true); }
function sacarCaja(i) { if (caja.classList.contains('cerrada')) return; elegidos.splice(i, 1); pintarCaja(false); }
btnCerrar.addEventListener('click', e => {
  if (!caja.classList.contains('cerrada')) {
    caja.classList.remove('desatando'); caja.classList.add('cerrada');
    btnCerrar.textContent = 'Sumar a tus antojos'; $('[data-vaciar]').textContent = 'Abrir y cambiar';
    $('[data-bajada]').textContent = 'Lista, con su moño. La sumás y la retirás en el local que elijas.';
    pintarCaja(false);
    return;
  }
  if (!kit?.carrito) return;
  const cuenta = {}; elegidos.forEach(id => (cuenta[id] = (cuenta[id] || 0) + 1));
  Object.entries(cuenta).forEach(([id, n], i) => kit.carrito.agregar(byId(id).k, n, { nota: 'Caja de regalo con moño', origen: i === 0 ? e.currentTarget : null }));
  aviso(`Caja de ${elegidos.length} antojos sumada`);
  setTimeout(() => kit.carrito.abrir(), 650);
});
$('[data-vaciar]').addEventListener('click', () => {
  if (caja.classList.contains('cerrada')) {
    caja.classList.add('desatando'); caja.classList.remove('cerrada');
    btnCerrar.textContent = 'Cerrar con moño'; $('[data-vaciar]').textContent = 'Empezar de nuevo';
    $('[data-bajada]').textContent = 'Elegí hasta 6 antojos. Tocá uno para sumarlo; tocalo en la caja para sacarlo.';
    setTimeout(() => caja.classList.remove('desatando'), 900);
    pintarCaja(false); return;
  }
  elegidos.length = 0; pintarCaja(false);
});
pintarChips(); pintarCaja(false);
// al llegar, la bandeja saluda (la caja arranca vacía)
const cajaIO = new IntersectionObserver(([en]) => {
  if (!en.isIntersecting) return; cajaIO.disconnect();
  $$('.chip').forEach((c, i) => setTimeout(() => { c.classList.add('hola'); setTimeout(() => c.classList.remove('hola'), 700); }, 300 + i * 110));
}, { threshold: 0.5 });
cajaIO.observe(caja);

/* ================= MENÚ (el sello) ================= */
const menu = $('#menu'); const btnMenu = $('[data-menu]');
let scrollMenu = 0;
function abrirMenu() { menu.hidden = false; btnMenu.setAttribute('aria-expanded', 'true'); html.classList.add('pop-abierto'); html.style.overflow = 'hidden'; $('.menu a').focus(); }
function cerrarMenu(foco = true) { if (menu.hidden) return; menu.hidden = true; btnMenu.setAttribute('aria-expanded', 'false'); html.classList.remove('pop-abierto'); html.style.overflow = ''; if (foco) btnMenu.focus(); }
btnMenu.addEventListener('click', abrirMenu);
$('[data-menu-cerrar]').addEventListener('click', () => cerrarMenu());
menu.addEventListener('click', e => { if (e.target === menu) cerrarMenu(); if (e.target.closest('a')) cerrarMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { cerrarFicha(); cerrarMenu(); } });

/* ================= BARRA DE DESKTOP ================= */
const barra = $('.barra');
new IntersectionObserver(([en]) => barra.classList.toggle('ver', !en.isIntersecting), { threshold: 0.12 }).observe($('#inicio'));
const secciones = ['historia', 'caja', 'carta', 'catering', 'locales'];
const navIO = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) $$('.barra__links a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id ? 'true' : 'false'));
}), { rootMargin: '-45% 0px -50% 0px' });
secciones.forEach(id => navIO.observe($('#' + id)));

/* la píldora del panel nunca tapa acciones; el carrito flotante se esconde solo en el hero y la caja en el celu */
const vistos = new Set();
const tapaIO = new IntersectionObserver(es => {
  es.forEach(en => (en.isIntersecting ? vistos.add(en.target.id) : vistos.delete(en.target.id)));
  html.classList.toggle('sin-pill', ['inicio', 'caja', 'carta', 'locales', 'pie'].some(id => vistos.has(id)));
  html.classList.toggle('sin-fab', celu() && (vistos.has('inicio') || vistos.has('caja') || vistos.has('locales')));
}, { threshold: 0, rootMargin: '-20% 0px -20% 0px' });
['inicio', 'caja', 'carta', 'locales', 'pie'].forEach(id => tapaIO.observe($('#' + id)));

/* ================= ENTRADAS (firma: la cinta) ================= */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: 0.18 });
$$('.cinta-in, .local-card').forEach(el => io.observe(el));

/* ================= ARRASTRE CON EL MOUSE ================= */
$$('[data-arrastre]').forEach(el => {
  let x0 = 0, s0 = 0, arr = false, movio = false;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || el.scrollWidth <= el.clientWidth + 2) return; arr = true; movio = false; x0 = e.clientX; s0 = el.scrollLeft; el.style.scrollSnapType = 'none'; el.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (!arr) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) movio = true; el.scrollLeft = s0 - dx; });
  addEventListener('pointerup', () => {
    if (!arr) return; arr = false; el.style.cursor = '';
    const antes = el.scrollLeft; el.style.scrollSnapType = ''; const despues = el.scrollLeft;
    if (antes !== despues) { el.scrollLeft = antes; el.scrollTo({ left: despues, behavior: 'smooth' }); }
  });
  el.addEventListener('click', e => { if (movio) { e.stopPropagation(); e.preventDefault(); movio = false; } }, true);
  el.addEventListener('dragstart', e => e.preventDefault());
});

/* ================= CARTA ================= */
const BAJADAS = {};
function templateItem(p, ctx) {
  const pedir = !String(p.categoria).startsWith('bebidas');
  const precio = ctx.money(ctx.precio ? ctx.precio(p) : p.precio);
  const foto = p.foto ? `<img class="item__mini" src="${ctx.asset(p.foto)}" alt="" width="56" height="56" loading="lazy" decoding="async">` : '';
  const nuevo = (p.etiquetas || []).includes('nuevo') ? '<span class="item__new">Nuevo</span>' : '';
  return `${foto}<div class="item__txt"><h3 class="item__nom">${p.nombre}${p.foto ? '<span class="punto" aria-hidden="true"></span>' : ''}${nuevo}</h3>${p.descripcion ? `<p class="item__desc">${p.descripcion}</p>` : ''}</div>
  <div class="item__der"><span class="item__precio${precio ? '' : ' na'}">${precio || 'A confirmar'}</span>${pedir && ctx.carrito && ctx.pedible(p) ? `<div data-kit-qty="${p.id}"></div>` : ''}</div>`;
}
const fotoCarta = $('[data-foto-carta]'); const fotoTxt = $('[data-foto-txt]');
document.addEventListener('kit:carta', e => {
  const { el, categorias } = e.detail;
  (categorias || []).forEach(c => (BAJADAS[c.id] = c.bajada || ''));
  $$('.kit-carta__panel', el).forEach(panel => {
    const cat = $('.kit-item', panel)?.dataset.cat;
    if (!cat) return;
    if (BAJADAS[cat] && !$('.bajada-cat', panel)) panel.insertAdjacentHTML('afterbegin', `<p class="bajada-cat">${BAJADAS[cat]}</p>`);
    if (['bebidas-calientes', 'bebidas-frias'].includes(cat)) panel.dataset.dos = '';
  });
  $$('.kit-item[data-photo]', el).forEach(it => it.classList.add('con-foto'));
  navCarta();
});
$('.carta').addEventListener('pointerover', e => {
  const it = e.target.closest('.kit-item[data-photo]'); if (!it || innerWidth < 1100) return;
  mostrarFoto(it.dataset.photo, $('.item__nom', it)?.childNodes[0]?.textContent || '', false);
});
const CAT_FOTO = { 'bebidas-calientes': ['img/cat-cafe.webp', 'Café con leche y capuccino, en el café de Llavallol', 1], 'bebidas-frias': ['img/cat-frias.webp', 'Iced coffee', 1], tortas: ['img/p-matilda.webp', 'Torta Matilda'], dulces: ['img/p-budin.webp', 'Budín de chocolate con chips'], facturas: ['img/p-danesa.webp', 'Danesa'], cuadrados: ['img/cat-cuadrados.webp', 'Una caja de cuadrados y dulces', 1], salados: ['img/p-scons.webp', 'Scon de queso'], fiestas: ['img/c-fiestas-560.webp', 'La mesa de fiestas', 1] };
function fotoSeccion() {
  const cat = $('.carta .kit-carta__panel:not([hidden]) .kit-item')?.dataset.cat; const f = CAT_FOTO[cat]; if (!f) return;
  mostrarFoto(f[0], f[1], !!f[2]);
}
function mostrarFoto(src, txt, cubrir) {
  if (fotoCarta.dataset.src === src) return;
  fotoCarta.dataset.src = src; fotoCarta.hidden = false; fotoCarta.classList.toggle('cubre', cubrir);
  fotoCarta.style.animation = 'none'; void fotoCarta.offsetWidth; fotoCarta.style.animation = '';
  fotoCarta.src = src; $('.hoja__ilus').hidden = true; fotoTxt.textContent = txt;
}
function navCarta() {
  fotoSeccion();
  const tabs = $$('.carta .kit-tab'); const i = tabs.findIndex(t => t.classList.contains('is-on'));
  $('[data-carta-mover="-1"]').disabled = i <= 0;
  $('[data-carta-mover="1"]').disabled = i >= tabs.length - 1;
}
$('.carta').addEventListener('click', e => { if (e.target.closest('.kit-tab')) requestAnimationFrame(navCarta); });
$$('[data-carta-mover]').forEach(b => b.addEventListener('click', () => {
  const tabs = $$('.carta .kit-tab'); const i = tabs.findIndex(t => t.classList.contains('is-on'));
  const n = tabs[i + Number(b.dataset.cartaMover)]; if (!n) return;
  n.click(); n.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  const top = $('.carta').getBoundingClientRect().top;
  if (top < 0) scrollTo({ top: scrollY + top - (innerWidth >= 1100 ? 90 : 10), behavior: 'smooth' });
}));

/* ================= CATERING: presupuesto ================= */
const pop = $('#pop-presupuesto');
let scrollY0 = 0;
function abrirPop() {
  scrollY0 = scrollY; document.body.style.top = `-${scrollY0}px`; document.body.classList.add('fijo');
  pop.showModal(); html.classList.add('pop-abierto');
}
function cerrarPop() { if (!pop.open) return; pop.close(); }
pop.addEventListener('close', () => { document.body.classList.remove('fijo'); document.body.style.top = ''; scrollTo(0, scrollY0); html.classList.remove('pop-abierto'); });
$('[data-presupuesto]').addEventListener('click', abrirPop);
$('[data-cerrar-pop]').addEventListener('click', cerrarPop);
pop.addEventListener('click', e => { if (e.target === pop) cerrarPop(); });
const fp = $('form', pop);
fp.fecha.min = new Date(Date.now() + 864e5 * 2).toISOString().slice(0, 10);
fp.addEventListener('submit', e => {
  e.preventDefault();
  if (!fp.nombre.value.trim()) { fp.nombre.setAttribute('aria-invalid', 'true'); fp.nombre.focus(); return; }
  fp.nombre.removeAttribute('aria-invalid');
  const L = [`¡Hola Brunette! Soy ${fp.nombre.value.trim()} y quiero un presupuesto de catering para ${fp.tipo.value.toLowerCase()}.`];
  if (fp.fecha.value) L.push(`Fecha: ${fp.fecha.value.split('-').reverse().join('/')}`);
  if (fp.personas.value) L.push(`Personas: ${fp.personas.value}`);
  if (fp.msg.value.trim()) L.push(fp.msg.value.trim());
  window.open(`https://wa.me/${WA_MOSTRADOR}?text=${encodeURIComponent(L.join('\n'))}`, '_blank', 'noopener');
  cerrarPop(); aviso('Listo, seguimos por WhatsApp');
});
$('[data-encargar-fiestas]').addEventListener('click', e => {
  if (!kit?.carrito) return;
  kit.carrito.agregar('menu-fiestas', 1, { origen: e.currentTarget });
  aviso('Menú de fiestas sumado: elegís el día al finalizar');
  setTimeout(() => kit.carrito.abrir(), 650);
});

/* ================= LOS LOCALES ================= */
const LOCALES = {
  llavallol: { nom: 'El café', dir: 'Llavallol 4202', desde: 480, hasta: 1200, horario: '8:00 a 20:00 hs', wa: '5491134874831', waTxt: 'WhatsApp del café', que: 'El café para quedarse, con mesas en la vereda.', lat: -34.5940574, lng: -58.5056595 },
  asuncion: { nom: 'El mostrador', dir: 'Asunción 4185', desde: 450, hasta: 1200, horario: '7:30 a 20:00 hs', wa: '5491162216639', waTxt: 'WhatsApp del mostrador', que: 'El de siempre: tortas, sándwiches, catering y encargos.', lat: -34.6018356, lng: -58.5129047 },
  beiro: { nom: 'Muy pronto', dir: 'Beiró 3278', pronto: true, horario: 'Abre muy pronto', que: 'El tercer Brunette de Devoto. La persiana ya está pintada.', lat: -34.598076, lng: -58.4989929 },
};
let sedeActual = 'llavallol', mapa = null; const pines = {};
function ponerSede(id, desdeKit = false) {
  sedeActual = id; const L = LOCALES[id];
  $$('.sede').forEach(b => b.setAttribute('aria-pressed', b.dataset.sede === id ? 'true' : 'false'));
  $('[data-sede-horario]').textContent = L.horario; $('[data-sede-dias]').textContent = L.pronto ? 'Beiró 3278' : 'Lunes a domingo';
  $('[data-sede-que]').textContent = L.que;
  const punto = $('[data-punto]'); const est = $('[data-sede-estado]');
  if (L.pronto) { est.textContent = 'Se viene el tercer local'; punto.className = 'estado__punto pronto'; }
  else { const e = estadoTexto(L.desde, L.hasta); est.textContent = e.txt; punto.className = 'estado__punto' + (e.abierto ? '' : ' off'); }
  const pedir = $('[data-sede-pedir]'); const wa = $('[data-sede-wa]');
  pedir.hidden = !!L.pronto;
  if (L.pronto) { wa.href = 'https://www.instagram.com/brunette.mostradordeantojos/'; wa.textContent = 'Seguí la apertura en Instagram'; }
  else { wa.href = `https://wa.me/${L.wa}`; wa.textContent = L.waTxt; }
  $('[data-sede-llegar]').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(L.dir + ', Villa Devoto, CABA')}`;
  Object.entries(pines).forEach(([k, m]) => m.getElement()?.classList.toggle('on', k === id));
  if (mapa && !desdeKit) mapa.panTo([L.lat, L.lng], { animate: true });
  if (kit?.carrito && !L.pronto && !desdeKit) kit.carrito.setSucursal(id);
}
$$('.sede').forEach(b => b.addEventListener('click', () => ponerSede(b.dataset.sede)));
$('[data-sede-pedir]').addEventListener('click', () => { if (!kit?.carrito) return; kit.carrito.setSucursal(sedeActual); kit.carrito.abrir(); });
document.addEventListener('kit:sucursal', e => { const id = e.detail?.id; if (id && id !== sedeActual && LOCALES[id]) ponerSede(id, true); });
ponerSede('llavallol', true);
function cargarMapa() {
  if (cargarMapa.ok) return; cargarMapa.ok = true;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/leaflet/leaflet.css'; document.head.appendChild(css);
  const s = document.createElement('script'); s.src = 'vendor/leaflet/leaflet.js'; s.async = true;
  s.onload = () => {
    const Lf = window.L;
    mapa = Lf.map('mapa', { scrollWheelZoom: false, zoomControl: false, attributionControl: true, tap: false });
    Lf.control.zoom({ position: 'topright' }).addTo(mapa);
    Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: 'tiles-papel', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(mapa);
    Object.entries(LOCALES).forEach(([id, L]) => {
      const icon = Lf.divIcon({ className: 'pin' + (L.pronto ? ' pin--pronto' : ''), html: `<img src="img/pin.png" alt="" width="46" height="46"><span>${L.pronto ? 'Beiró · muy pronto' : L.nom}</span>`, iconSize: [46, 46], iconAnchor: [23, 23] });
      pines[id] = Lf.marker([L.lat, L.lng], { icon, title: `Brunette ${L.dir}`, keyboard: true }).addTo(mapa).on('click', () => ponerSede(id));
    });
    mapa.fitBounds(Lf.latLngBounds(Object.values(LOCALES).map(L => [L.lat, L.lng])), { padding: celu() ? [60, 60] : [110, 110] });
    ponerSede(sedeActual, true);
  };
  document.head.appendChild(s);
}
new IntersectionObserver(([en], o) => { if (en.isIntersecting) { o.disconnect(); cargarMapa(); } }, { rootMargin: '600px 0px' }).observe($('#mapa'));

/* ================= KIT (se carga después de la intro, así no le roba red al hero) ================= */
const kitListo = new Promise(r => { if (!html.classList.contains('con-intro')) return r(); const t = setInterval(() => { if (!html.classList.contains('con-intro')) { clearInterval(t); r(); } }, 120); setTimeout(r, 2600); });
(async () => {
  await kitListo;
  try {
    const { initKit } = await import('../kit/kit.js?v=1');
    kit = await initKit({
      config: 'cliente.json',
      imagenes: { lqip: 'img/lqip.json' },
      carta: { template: templateItem, itemClass: 'item' },
      carrito: { label: 'Tus antojos', icono: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.3 11.1a2 2 0 0 1-2 1.9H8.3a2 2 0 0 1-2-1.9L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>' },
    });
    productos = await kit.store.getProductos();
    pintarVidriera(); pintarChips(); pintarCaja(false);
    const contar = () => { const n = (kit.carrito?.lineas || []).reduce((a, l) => a + (l.cant || 0), 0); $('[data-n]').textContent = n; };
    contar(); document.addEventListener('kit:carrito', contar);
    document.addEventListener('kit:precios', async () => { productos = await kit.store.getProductos(); pintarVidriera(); pintarChips(); pintarCaja(false); });
    kit.store.onChange(async () => { productos = await kit.store.getProductos(); pintarVidriera(); pintarChips(); pintarCaja(false); });
    const suc = kit.carrito?.sucursal?.id; if (suc && LOCALES[suc]) ponerSede(suc, true);
  } catch (err) { console.error('[brunette] kit', err); }
})();

/* ================= INTRO: la persiana sube ================= */
(async function intro() {
  if (!html.classList.contains('con-intro')) { html.classList.add('listo'); return; }
  const el = $('.intro');
  const esperar = Promise.race([
    Promise.all([document.fonts.ready, ...$$('.estante[data-estante="0"] img').map(i => i.decode().catch(() => {}))]),
    new Promise(r => setTimeout(r, 450)),
  ]);
  await esperar;
  const c = celu();
  el.classList.add('va');
  setTimeout(() => html.classList.add('listo'), c ? 620 : 760);
  setTimeout(() => { html.classList.remove('con-intro'); el.remove(); }, c ? 1260 : 1500);
})();
