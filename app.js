/* BREND MARKETPLACE KYY — app.js (tahap 1)
   Data demo dipakai sebagai fallback. Saat backend siap, /api/articles & /api/products
   akan otomatis dipakai (lihat API.load). */
'use strict';

const SITE = { name: 'BREND MARKETPLACE KYY', url: location.origin };
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = n => 'Rp' + Number(n).toLocaleString('id-ID');
const COLORS = ['#FFE14D', '#5CC8FF', '#FF9ECF', '#9DFF8A', '#FFB347'];

/* ---------- DATA DEMO ---------- */
const DEMO = {
  articles: [
    { slug: 'ai-agent-2027', title: 'AI Agent 2027: Dari Asisten Chat ke Pekerja Digital Otonom', cat: 'AI', date: '2026-12-18', img: '', excerpt: 'Agen AI mulai mengerjakan tugas multi-langkah tanpa pengawasan. Apa artinya bagi developer?', body: ['Agen AI kini mampu merencanakan, memakai tool, dan memeriksa hasil kerjanya sendiri.', 'Bagi developer, peluangnya ada pada integrasi, evaluasi, dan keamanan alur kerja agen.'] },
    { slug: 'rust-vs-go-backend', title: 'Rust vs Go untuk Backend: Mana yang Cocok Buat Proyekmu?', cat: 'Coding', date: '2026-12-16', img: '', excerpt: 'Perbandingan performa, kurva belajar, dan ekosistem untuk layanan web modern.', body: ['Go unggul dalam kecepatan pengembangan dan konkurensi sederhana.', 'Rust unggul pada kontrol memori dan performa ekstrem, dengan kurva belajar lebih curam.'] },
    { slug: 'hp-flagship-2026', title: 'Rangkuman HP Flagship Akhir 2026: Kamera dan Baterai Jadi Medan Tempur', cat: 'Gadget', date: '2026-12-15', img: '', excerpt: 'Siapa yang paling layak dibeli menjelang tahun baru?', body: ['Persaingan kini bergeser dari spesifikasi chip ke efisiensi daya dan fitur AI on-device.'] },
    { slug: 'tutorial-rest-api-php', title: 'Tutorial: Bikin REST API Sederhana dengan PHP Native', cat: 'Tutorial', date: '2026-12-12', img: '', excerpt: 'Langkah demi langkah membuat endpoint JSON yang aman dan rapi.', body: ['Mulai dari routing sederhana, koneksi PDO, hingga validasi input.', 'Jangan lupa prepared statement untuk mencegah SQL injection.'] },
    { slug: 'phishing-qris-palsu', title: 'Waspada Phishing QRIS Palsu: Ini Cara Mengenalinya', cat: 'Cyber Security', date: '2026-12-10', img: '', excerpt: 'Modus penipuan lewat kode QR makin canggih. Kenali tandanya.', body: ['Selalu cek nama merchant sebelum membayar.', 'Hindari memindai QR dari sumber tidak dikenal.'] },
    { slug: 'llm-lokal-laptop', title: 'Menjalankan LLM Lokal di Laptop Biasa: Bisa atau Tidak?', cat: 'AI', date: '2026-12-08', img: '', excerpt: 'Model kecil terkuantisasi membuat AI offline makin realistis.', body: ['Model 7B terkuantisasi bisa berjalan di laptop dengan RAM 16 GB.'] }
  ],
  products: [
    { id: 'p1', name: 'Script Toko Online Lengkap', type: 'Source Code', price: 150000, old: 250000, stack: 'PHP · MySQL', desc: 'Toko online siap pakai: katalog, keranjang, checkout, dan panel admin.', feats: ['Panel admin responsif', 'Auto delivery produk digital', 'Dokumentasi instalasi'] },
    { id: 'p2', name: 'Template Landing Page Neobrutalism', type: 'Template', price: 49000, old: 0, stack: 'HTML · CSS · JS', desc: 'Paket 10 landing page bergaya neobrutalism, ringan tanpa framework.', feats: ['10 layout siap pakai', '100% responsif', 'Lisensi pemakaian pribadi & klien'] },
    { id: 'p3', name: 'Bot WhatsApp Auto Order', type: 'Script', price: 99000, old: 149000, stack: 'Node.js', desc: 'Bot WhatsApp untuk menerima pesanan dan mengirim konfirmasi otomatis.', feats: ['Menu & katalog otomatis', 'Integrasi pembayaran', 'Mudah dikonfigurasi'] },
    { id: 'p4', name: 'Dashboard Admin UI Kit', type: 'Template', price: 79000, old: 0, stack: 'HTML · CSS · JS', desc: 'Komponen dashboard lengkap: tabel, grafik, form, dan modal.', feats: ['40+ komponen', 'Mode gelap', 'Mudah dikustomisasi'] },
    { id: 'p5', name: 'Portal Berita Auto AI', type: 'Source Code', price: 199000, old: 299000, stack: 'PHP · MySQL', desc: 'CMS berita dengan generator artikel AI, SEO, dan slot iklan.', feats: ['Generate artikel dari judul', 'Sitemap otomatis', 'Siap AdSense'] }
  ]
};

/* ---------- API (backend tahap 3) ---------- */
const API = {
  async load(path, fallback) {
    try {
      const r = await fetch('api/' + path, { headers: { Accept: 'application/json' } });
      if (!r.ok) throw 0;
      return await r.json();
    } catch (e) { return fallback; }
  }
};

/* ---------- STATE ---------- */
const state = { articles: [], products: [], cat: 'Semua', ptype: 'Semua', q: '', sort: 'new', cart: [] };
try { state.cart = JSON.parse(localStorage.getItem('kyy_cart') || '[]'); } catch (e) { }

/* ---------- UTIL ---------- */
const thumb = (item, i, label) => {
  const st = item.img ? `background-image:url('${esc(item.img)}')` : `background:${COLORS[i % COLORS.length]}`;
  return `<div class="thumb" style="${st}" role="img" aria-label="${esc(item.title || item.name)}">${item.img ? '' : esc(label)}</div>`;
};
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); };
const fmtDate = d => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

/* ---------- SEO DINAMIS ---------- */
function setMeta({ title, desc, img, url, type = 'website', ld }) {
  document.title = title;
  const set = (sel, attr, val) => { let el = $(sel); if (!el) return; el.setAttribute(attr, val); };
  set('meta[name="description"]', 'content', desc);
  set('meta[property="og:title"]', 'content', title);
  set('meta[property="og:description"]', 'content', desc);
  set('meta[property="og:type"]', 'content', type);
  if (img) set('meta[property="og:image"]', 'content', img);
  set('link[rel="canonical"]', 'href', url || SITE.url + '/');
  let s = $('#ld-dyn'); if (s) s.remove();
  if (ld) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'ld-dyn'; s.textContent = JSON.stringify(ld); document.head.appendChild(s); }
}

/* ---------- RENDER ---------- */
function renderTicker() {
  const items = state.articles.slice(0, 6).map(a => `<span>▪ ${esc(a.title)}</span>`).join('');
  $('#ticker').innerHTML = items + items;
}
function renderHero() {
  const [main, ...rest] = state.articles;
  if (!main) return;
  $('#heroMain').innerHTML = `${thumb(main, 0, main.cat)}<div class="body"><span class="tag red">${esc(main.cat)}</span><h1>${esc(main.title)}</h1><p>${esc(main.excerpt)}</p><p class="meta">${fmtDate(main.date)}</p></div>`;
  $('#heroMain').onclick = () => (location.hash = '#/artikel/' + main.slug);
  $('#heroSide').innerHTML = rest.slice(0, 3).map((a, i) => `<article class="card mini" data-slug="${esc(a.slug)}">${thumb(a, i + 1, '')}<div><span class="tag blue">${esc(a.cat)}</span><h3>${esc(a.title)}</h3></div></article>`).join('');
  document.querySelectorAll('.mini').forEach(el => el.onclick = () => (location.hash = '#/artikel/' + el.dataset.slug));
}
function renderCats() {
  const cats = ['Semua', ...new Set(state.articles.map(a => a.cat))];
  $('#cats').innerHTML = cats.map(c => `<button class="chip ${c === state.cat ? 'on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  document.querySelectorAll('#cats .chip').forEach(b => b.onclick = () => { state.cat = b.dataset.c; renderCats(); renderNews(); });
}
function renderNews() {
  const q = state.q.toLowerCase();
  const list = state.articles.filter(a => (state.cat === 'Semua' || a.cat === state.cat) && (!q || (a.title + a.excerpt).toLowerCase().includes(q)));
  $('#newsGrid').innerHTML = list.map((a, i) => `<article class="card item" tabindex="0" data-slug="${esc(a.slug)}">${thumb(a, i, a.cat)}<div class="body"><span class="tag">${esc(a.cat)}</span><h3>${esc(a.title)}</h3><p>${esc(a.excerpt)}</p><span class="meta">${fmtDate(a.date)}</span></div></article>`).join('') || '<p>Artikel tidak ditemukan.</p>';
  document.querySelectorAll('#newsGrid .item').forEach(el => { el.onclick = () => (location.hash = '#/artikel/' + el.dataset.slug); el.onkeydown = e => e.key === 'Enter' && el.click(); });
}
function renderPTypes() {
  const types = ['Semua', ...new Set(state.products.map(p => p.type))];
  $('#ptypes').innerHTML = types.map(t => `<button class="chip ${t === state.ptype ? 'on' : ''}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  document.querySelectorAll('#ptypes .chip').forEach(b => b.onclick = () => { state.ptype = b.dataset.t; renderPTypes(); renderProducts(); });
}
function renderProducts() {
  const q = state.q.toLowerCase();
  let list = state.products.filter(p => (state.ptype === 'Semua' || p.type === state.ptype) && (!q || (p.name + p.desc).toLowerCase().includes(q)));
  if (state.sort === 'low') list.sort((a, b) => a.price - b.price);
  if (state.sort === 'high') list.sort((a, b) => b.price - a.price);
  $('#productGrid').innerHTML = list.map((p, i) => `<article class="card item" data-id="${esc(p.id)}">${thumb({ img: p.img, name: p.name }, i + 2, '</>')}<div class="body"><div><span class="tag red">${esc(p.type)}</span> <span class="tag">${esc(p.stack)}</span></div><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="foot"><div class="price">${rp(p.price)}${p.old ? `<s>${rp(p.old)}</s>` : ''}</div><div><button class="btn sm" data-prev="${esc(p.id)}">Detail</button> <button class="btn sm red" data-add="${esc(p.id)}">+ Beli</button></div></div></div></article>`).join('') || '<p>Produk tidak ditemukan.</p>';
  document.querySelectorAll('[data-prev]').forEach(b => b.onclick = () => (location.hash = '#/produk/' + b.dataset.prev));
  document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => addToCart(b.dataset.add));
}

/* ---------- MODAL + ROUTING ---------- */
function openModal(html) { $('#modalBody').innerHTML = html; $('#overlay').hidden = false; document.body.style.overflow = 'hidden'; $('#modal').scrollTop = 0; }
function closeModal() { $('#overlay').hidden = true; document.body.style.overflow = ''; if (location.hash.startsWith('#/')) history.replaceState(null, '', location.pathname + '#/'); resetMeta(); }
function resetMeta() { setMeta({ title: SITE.name + ' — Berita Teknologi & Toko Source Code', desc: 'Portal berita teknologi & AI plus toko source code, script, dan template siap pakai. Auto delivery, pembayaran QRIS.' }); }

function route() {
  const h = location.hash;
  let m;
  if ((m = h.match(/^#\/artikel\/(.+)$/))) {
    const a = state.articles.find(x => x.slug === m[1]); if (!a) return;
    const url = `${SITE.url}/#/artikel/${a.slug}`;
    setMeta({ title: `${a.title} | ${SITE.name}`, desc: a.excerpt, img: a.img, url, type: 'article', ld: { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: a.title, datePublished: a.date, articleSection: a.cat, description: a.excerpt, publisher: { '@type': 'Organization', name: SITE.name } } });
    openModal(`${thumb(a, 0, a.cat)}<article class="inner"><span class="tag red">${esc(a.cat)}</span><h1>${esc(a.title)}</h1><p class="meta">${fmtDate(a.date)}</p>${a.body.map(p => `<p>${esc(p)}</p>`).join('')}<aside class="ad-slot"><small>IKLAN</small><div class="ad-box">Slot Iklan In-Article</div></aside></article>`);
  } else if ((m = h.match(/^#\/produk\/(.+)$/))) {
    const p = state.products.find(x => x.id === m[1]); if (!p) return;
    setMeta({ title: `${p.name} | ${SITE.name}`, desc: p.desc, img: p.img, url: `${SITE.url}/#/produk/${p.id}`, ld: { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.desc, offers: { '@type': 'Offer', priceCurrency: 'IDR', price: p.price, availability: 'https://schema.org/InStock' } } });
    openModal(`${thumb({ img: p.img, name: p.name }, 1, '</>')}<div class="inner"><span class="tag red">${esc(p.type)}</span> <span class="tag">${esc(p.stack)}</span><h1>${esc(p.name)}</h1><p>${esc(p.desc)}</p><ul>${p.feats.map(f => `<li>${esc(f)}</li>`).join('')}</ul><div class="price" style="margin-bottom:14px">${rp(p.price)}${p.old ? `<s>${rp(p.old)}</s>` : ''}</div><button class="btn red block" id="addInModal">TAMBAH KE KERANJANG</button></div>`);
    $('#addInModal').onclick = () => { addToCart(p.id); closeModal(); };
  } else if ($('#overlay').hidden === false) { $('#overlay').hidden = true; document.body.style.overflow = ''; resetMeta(); }
}

/* ---------- KERANJANG ---------- */
const saveCart = () => { try { localStorage.setItem('kyy_cart', JSON.stringify(state.cart)); } catch (e) { } };
function addToCart(id) {
  if (state.cart.includes(id)) return toast('Sudah ada di keranjang');
  state.cart.push(id); saveCart(); renderCart(); toast('Ditambahkan ke keranjang');
}
function renderCart() {
  const items = state.cart.map(id => state.products.find(p => p.id === id)).filter(Boolean);
  $('#cartCount').textContent = items.length;
  $('#cartItems').innerHTML = items.map(p => `<div class="cart-row"><div><b>${esc(p.name)}</b><br>${rp(p.price)}</div><button data-rm="${esc(p.id)}">HAPUS</button></div>`).join('') || '<p>Keranjang kosong.</p>';
  $('#cartTotal').textContent = rp(items.reduce((s, p) => s + p.price, 0));
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { state.cart = state.cart.filter(x => x !== b.dataset.rm); saveCart(); renderCart(); });
}
const toggleCart = open => { const d = $('#drawer'); d.classList.toggle('open', open); d.setAttribute('aria-hidden', !open); };

/* ---------- INIT ---------- */
async function init() {
  [state.articles, state.products] = await Promise.all([API.load('articles.php', DEMO.articles), API.load('products.php', DEMO.products)]);
  renderTicker(); renderHero(); renderCats(); renderNews(); renderPTypes(); renderProducts(); renderCart(); route();

  $('#yr').textContent = new Date().getFullYear();
  $('#search').oninput = e => { state.q = e.target.value; renderNews(); renderProducts(); };
  $('#sort').onchange = e => { state.sort = e.target.value; renderProducts(); };
  $('#cartBtn').onclick = () => toggleCart(true);
  $('#closeCart').onclick = () => toggleCart(false);
  $('#closeModal').onclick = closeModal;
  $('#overlay').onclick = e => { if (e.target.id === 'overlay') closeModal(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); toggleCart(false); } });
  $('#burger').onclick = () => { const o = $('#nav').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); };
  $('#nav').onclick = () => $('#nav').classList.remove('open');
  $('#checkoutBtn').onclick = () => state.cart.length ? (location.href = 'checkout.html') : toast('Keranjang masih kosong');
  $('#subForm').onsubmit = async e => {
    e.preventDefault();
    const email = $('#subEmail').value.trim();
    try { const r = await fetch('api/subscribe.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }); if (!r.ok) throw 0; toast('Berhasil bergabung!'); e.target.reset(); }
    catch (err) { toast('Backend belum aktif (tahap 3)'); }
  };
  window.addEventListener('hashchange', route);
}
init();
