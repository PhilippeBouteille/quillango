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

function renderPieces(lang) {
  if (!grid) return;
  grid.textContent = '';
  PIECES.forEach(([file, es, en]) => {
    const name = lang === 'en' ? en : es;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', name);
    const img = document.createElement('img');
    img.src = wix(file, '700,1100');
    img.alt = name;
    img.style.objectPosition = 'center 25%';
    btn.append(img);
    btn.onclick = () => {
      const big = zoom.querySelector('img');
      big.src = wix(file, '1600,1600', 90);
      big.alt = name;
      document.getElementById('zname').textContent = name;
      const a = document.getElementById('zask');
      a.href = 'mailto:contacto@quillango.cl?subject=' + encodeURIComponent((lang === 'en' ? 'Enquiry: ' : 'Consulta: ') + name);
      a.textContent = lang === 'en' ? 'Ask about this piece' : 'Consultar por esta pieza';
      zoom.showModal();
    };
    grid.append(btn);
  });
}

function applyTranslations(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-es]').forEach(el => { el.textContent = el.dataset[lang]; });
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
