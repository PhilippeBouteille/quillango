const wix = (file, size, q = 85) => {
  const [w, h] = size.split(',');
  return `https://static.wixstatic.com/media/4ebbbf_${file}/v1/fit/w_${w},h_${h},q_${q}/f.${file.split('.').pop()}`;
};

/* Piezas: nombres tomados del Wix, a validar con la creadora */
const PIECES = [["7ffa69555f094a80bda542420cae11d5~mv2_d_2159_4127_s_2.jpg", "Manga", "Sleeve wrap"], ["47230629ecca48509012f1cfee954ebd~mv2.jpg", "Chaqueta con flecos de lana de oveja", "Sheep wool fringe jacket"], ["66f121d5ac0a41ffa3929000a4536baf~mv2.jpg", "Manta mujer", "Women's wrap"], ["75a329a88e3d486bbda8686169087b4e~mv2_d_1240_3696_s_2.jpg", "Manta de alpaca color natural", "Natural alpaca wrap"], ["d130214863ac42d9bda680f8c4d8ee85~mv2.jpg", "Envolvente color natural", "Natural shawl"], ["ea9151422bf34327804cb414aee7a88b~mv2_d_1930_1282_s_2.jpg", "Blusón", "Tunic"], ["923a05a49c8444ae986bcf0a02828757~mv2.jpg", "Mantas", "Blankets"], ["ecf05bab96864906a2e4e0e8c4d95f46~mv2_d_2724_4328_s_4_2.jpg", "Chaqueta con flecos de alpaca", "Alpaca fringe jacket"], ["39afd3d00bff4302872d10220a2c70ae~mv2.jpg", "Tejido verde", "Green weave"]];

document.querySelectorAll('img[data-s]').forEach(img => { img.src = wix(img.dataset.w, img.dataset.s); });

document.querySelectorAll('[data-bg]').forEach(el => { el.style.backgroundImage = `url(${wix(el.dataset.bg, '1920,1280')})`; });
const grid = document.getElementById('grid');
const zoom = document.getElementById('zoom');

/* Carrusel de la colección: tres copias de la lista para un bucle sin corte */
const carousel = document.getElementById('carousel');
const pauseBtn = document.getElementById('pause');
const SPEED = 30; // px por segundo
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let stopped = reduced.matches, hover = false, focus = false, drag = null, touchUntil = 0, dragged = false;
let pos = 0, last = null;
let byPointer = false;

const setWidth = () => grid.children[PIECES.length].offsetLeft - grid.children[0].offsetLeft;

/* Mantiene la posición cerca de la copia central */
function wrap(x) {
  const w = setWidth();
  if (x < w * 0.5) return x + w;
  if (x >= w * 1.5) return x - w;
  return x;
}

function labelPause() {
  if (!pauseBtn) return;
  const en = document.documentElement.lang === 'en';
  pauseBtn.textContent = stopped ? (en ? 'Play' : 'Reproducir') : (en ? 'Pause' : 'Pausar');
}

function openPiece(i) {
  const name = PIECES[i][document.documentElement.lang === 'en' ? 2 : 1];
  const big = zoom.querySelector('img');
  big.src = wix(PIECES[i][0], '1600,1600', 90);
  big.alt = name;
  document.getElementById('zname').textContent = name;
  const a = document.getElementById('zask');
  const en = document.documentElement.lang === 'en';
  a.href = 'mailto:contacto@quillango.cl?subject=' + encodeURIComponent((en ? 'Enquiry: ' : 'Consulta: ') + name);
  a.textContent = en ? 'Ask about this piece' : 'Consultar por esta pieza';
  zoom.showModal();
}

function renderPieces(lang) {
  if (!grid) return;
  grid.textContent = '';
  for (let copy = 0; copy < 3; copy++) {
    PIECES.forEach(([file, es, en], i) => {
      const name = lang === 'en' ? en : es;
      const btn = document.createElement('button');
      btn.type = 'button';
      // solo la copia central se anuncia y se recorre con el teclado
      if (copy !== 1) { btn.tabIndex = -1; btn.setAttribute('aria-hidden', 'true'); }
      const img = document.createElement('img');
      img.src = wix(file, '700,1100');
      img.alt = '';
      img.draggable = false;
      btn.append(img, name);
      btn.onclick = e => { if (dragged) return; byPointer = e.detail > 0; openPiece(i); };
      grid.append(btn);
    });
  }
  pos = setWidth();
  carousel.scrollLeft = pos;
  labelPause();
}

function tick(now) {
  const dt = last === null ? 0 : Math.min(now - last, 100) / 1000;
  last = now;
  if (!stopped && !hover && !focus && !drag && !zoom.open && now > touchUntil) {
    // si el usuario desplazó a mano, se retoma desde donde quedó
    if (Math.abs(carousel.scrollLeft - pos) > 2) pos = carousel.scrollLeft;
    pos = wrap(pos + SPEED * dt);
    carousel.scrollLeft = pos;
  }
  requestAnimationFrame(tick);
}

function initCarousel() {
  carousel.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  carousel.addEventListener('pointerleave', () => { hover = false; });
  // foco de teclado: pausa y centra la pieza seleccionada
  carousel.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return;
    focus = true;
    e.target.scrollIntoView({ block: 'nearest', inline: 'center' });
  });
  carousel.addEventListener('focusout', () => { focus = false; });
  carousel.addEventListener('pointerdown', e => {
    dragged = false;
    if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, left: carousel.scrollLeft };
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) { dragged = true; carousel.classList.add('drag'); }
    const target = drag.left - dx;
    const wrapped = wrap(target);
    drag.left += wrapped - target;
    carousel.scrollLeft = wrapped;
  });
  const release = () => { drag = null; carousel.classList.remove('drag'); };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  // táctil: desplazamiento nativo; se reanuda 2 s después
  const touched = () => { touchUntil = performance.now() + 2000; };
  ['touchstart', 'touchmove', 'touchend', 'wheel'].forEach(t => carousel.addEventListener(t, touched, { passive: true }));
  carousel.addEventListener('scroll', () => {
    if (drag || performance.now() > touchUntil) return;
    const x = wrap(carousel.scrollLeft);
    if (x !== carousel.scrollLeft) carousel.scrollLeft = x;
  }, { passive: true });
  // abierto con ratón o dedo: al cerrar, soltar el foco para que siga el movimiento
  zoom.addEventListener('close', () => {
    if (!byPointer) return;
    document.activeElement.blur();
    focus = false;
  });
  pauseBtn.onclick = () => { stopped = !stopped; labelPause(); };
  requestAnimationFrame(tick);
}

function applyTranslations(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-es]').forEach(el => { el.textContent = el.dataset[lang]; });
  document.querySelectorAll('[data-href-es]').forEach(a => { a.href = a.getAttribute('data-href-' + lang); });
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  renderPieces(lang);
}

function initialLang() {
  if (/bot|crawl|spider|slurp|lighthouse|pagespeed|facebookexternalhit|whatsapp/i.test(navigator.userAgent)) return 'es';
  let saved = null;
  try { saved = localStorage.getItem('quillango-lang'); } catch (e) {}
  if (saved === 'es' || saved === 'en') return saved;
  return navigator.language.startsWith('en') ? 'en' : 'es';
}

document.querySelectorAll('.lang button').forEach(b => {
  b.onclick = () => {
    try { localStorage.setItem('quillango-lang', b.dataset.lang); } catch (e) {}
    applyTranslations(b.dataset.lang);
  };
});
if (zoom) zoom.addEventListener('click', e => { if (e.target === zoom) zoom.close(); });
applyTranslations(initialLang());
if (carousel) initCarousel();

/* Menú hamburguesa (móvil) */
const header = document.querySelector('header');
const burger = document.querySelector('.burger');
const setMenu = open => { header.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.onclick = () => setMenu(!header.classList.contains('open'));
document.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('click', e => { if (!header.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
