// app.js — hash router + view rendering
const app = document.getElementById("app");
let activeCategory = "Semua";
let searchQuery = "";
let currentCheckoutStep = 1;

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 2600);
}

function waveform() {
  return `<div class="waveform-divider-wrap">${document.getElementById("tpl-waveform").innerHTML}</div>`;
}

// ---------------- ROUTER ----------------
function router() {
  const hash = location.hash || "#/";
  const [, path, param] = hash.match(/^#\/([a-z]*)\/?(.*)$/i) || [];

  window.scrollTo({ top: 0, behavior: "instant" });

  if (!path) return renderHome();
  if (path === "produk" && param) return renderDetail(param);
  if (path === "keranjang") return renderCart();
  if (path === "akun") return renderAccount();
  if (path === "checkout") return renderCheckout();
  if (path === "riwayat") return renderHistory();
  if (path === "admin") return renderAdmin();
  return renderHome();
}
window.addEventListener("hashchange", router);

// ---------------- HOME / JELAJAHI PRODUK ----------------
function renderHome() {
  const filtered = PRODUCTS.filter(p => {
    const catOk = activeCategory === "Semua" || p.category === activeCategory;
    const qOk = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return catOk && qOk;
  });

  app.innerHTML = `
    <section class="hero">
      <div class="hero-inner">
        <div>
          <span class="eyebrow">BlackMamer Studio · Marketplace</span>
          <h1>Aset panggung digital<br>untuk <span class="accent">creator</span> Roblox.</h1>
          <p class="lead">Sistem DJ, efek panggung, dan UI premium — dibuat oleh studio yang juga memakainya sendiri untuk membangun dunia virtual.</p>
          <div class="stat-row">
            <div class="stat"><b>${PRODUCTS.length}</b><span>Produk</span></div>
            <div class="stat"><b>100%</b><span>Lisensi Terproteksi</span></div>
            <div class="stat"><b>QRIS</b><span>Pembayaran</span></div>
          </div>
        </div>
        <div class="hero-rings" aria-hidden="true">
          <svg viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="94" fill="none" stroke="var(--border)" stroke-width="1"/>
            <circle cx="100" cy="100" r="74" fill="none" stroke="var(--gold)" stroke-width="1" opacity="0.5"/>
            <circle cx="100" cy="100" r="54" fill="none" stroke="var(--border)" stroke-width="1"/>
            <circle cx="100" cy="100" r="34" fill="none" stroke="var(--gold)" stroke-width="1" opacity="0.7"/>
            <circle cx="100" cy="100" r="6" fill="var(--gold)"/>
          </svg>
        </div>
      </div>
    </section>

    ${waveform()}

    <section class="container section" style="padding-top:0">
      <div class="filter-bar">
        <input class="search-input" type="text" placeholder="Cari produk…" value="${searchQuery}" id="search-input">
        <div class="chip-row" id="chip-row">
          ${CATEGORIES.map(c => `<button class="chip ${c === activeCategory ? "active" : ""}" data-cat="${c}">${c}</button>`).join("")}
        </div>
      </div>

      <div class="product-grid">
        ${filtered.map(cardHTML).join("") || `<div class="empty-state">Tidak ada produk yang cocok. Coba kata kunci lain.</div>`}
      </div>
    </section>
  `;

  document.getElementById("search-input").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderHome();
    document.getElementById("search-input").focus();
    document.getElementById("search-input").selectionStart = document.getElementById("search-input").value.length;
  });

  document.querySelectorAll("[data-cat]").forEach(btn => {
    btn.addEventListener("click", () => { activeCategory = btn.dataset.cat; renderHome(); });
  });

  document.querySelectorAll(".card").forEach(card => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
    card.addEventListener("click", () => location.hash = `#/produk/${card.dataset.id}`);
  });
}

function cardHTML(p) {
  return `
    <div class="card" data-id="${p.id}">
      <div class="card-media">
        <img src="${p.thumb}" alt="${p.name}" loading="lazy">
        ${p.badge ? `<span class="card-badge">${p.badge}</span>` : ""}
      </div>
      <div class="card-body">
        <span class="card-cat">${p.category}</span>
        <h3 class="card-title">${p.name}</h3>
        <div class="card-foot">
          <span class="card-price">${p.originalPrice ? `<span class="orig">${formatIDR(p.originalPrice)}</span>` : ""}${formatIDR(p.price)}</span>
        </div>
      </div>
    </div>
  `;
}

// ---------------- DETAIL & PREVIEW ----------------
function renderDetail(id) {
  const p = findProduct(id);
  if (!p) { app.innerHTML = `<div class="container section empty-state">Produk tidak ditemukan.</div>`; return; }

  app.innerHTML = `
    <section class="container section">
      <a href="#/" class="btn btn-ghost btn-sm">&larr; Kembali</a>
      <div class="detail-grid">
        <div>
          <div class="gallery-main"><img src="${p.gallery[0]}" id="gallery-main-img" alt="${p.name}"></div>
          <div class="gallery-thumbs">
            ${p.gallery.map((g, i) => `<img src="${g}" class="${i === 0 ? "active" : ""}" data-src="${g}">`).join("")}
          </div>
        </div>
        <div class="detail-info">
          <span class="eyebrow">${p.category}</span>
          <h1>${p.name}</h1>
          <div class="detail-price-row">
            <span class="detail-price price">${formatIDR(p.price)}</span>
            ${p.originalPrice ? `<span class="price" style="color:var(--text-faint);text-decoration:line-through">${formatIDR(p.originalPrice)}</span>` : ""}
          </div>
          <p class="detail-desc">${p.description}</p>

          <div class="spec-list">
            ${p.specs.map(s => `<div class="spec-row"><span>${s.k}</span><span>${s.v}</span></div>`).join("")}
          </div>

          <div class="detail-actions">
            <button class="btn btn-primary btn-block" id="add-cart-btn">Tambah ke Keranjang</button>
            <button class="btn btn-ghost" id="buy-now-btn">Beli Sekarang</button>
          </div>

          <div class="license-note">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/></svg>
            <span>Setiap pembelian menghasilkan <b>license key unik</b> yang wajib divalidasi di dalam produk. Key tidak bisa dipindahtangankan.</span>
          </div>
        </div>
      </div>
    </section>
  `;

  document.querySelectorAll(".gallery-thumbs img").forEach(t => {
    t.addEventListener("click", () => {
      document.getElementById("gallery-main-img").src = t.dataset.src;
      document.querySelectorAll(".gallery-thumbs img").forEach(x => x.classList.remove("active"));
      t.classList.add("active");
    });
  });

  document.getElementById("add-cart-btn").addEventListener("click", () => {
    Store.addToCart(p.id);
    toast(`${p.name} ditambahkan ke keranjang`);
  });
  document.getElementById("buy-now-btn").addEventListener("click", () => {
    Store.addToCart(p.id);
    location.hash = "#/keranjang";
  });
}

// ---------------- KERANJANG ----------------
function renderCart() {
  const cart = Store.getCart();
  const items = cart.map(findProduct).filter(Boolean);

  app.innerHTML = `
    <section class="container section">
      <h1 style="font-size:28px;margin-bottom:6px">Keranjang Belanja</h1>
      <p style="margin-bottom:20px">${items.length} produk siap checkout</p>

      <div class="cart-layout">
        <div>
          ${items.length ? items.map(p => `
            <div class="cart-item" data-id="${p.id}">
              <img src="${p.thumb}" alt="${p.name}">
              <div class="cart-item-info">
                <span class="cart-item-cat">${p.category}</span>
                <h4>${p.name}</h4>
              </div>
              <span class="cart-item-price">${formatIDR(p.price)}</span>
              <button class="remove-btn" data-remove="${p.id}">Hapus</button>
            </div>
          `).join("") : `<div class="empty-state">Keranjang masih kosong. <a href="#/" style="color:var(--gold)">Jelajahi produk →</a></div>`}
        </div>

        <div class="summary-box">
          <div class="summary-row"><span>Subtotal</span><span class="price">${formatIDR(Store.cartTotal())}</span></div>
          <div class="summary-row"><span>Biaya admin</span><span class="price">Rp0</span></div>
          <div class="summary-total"><span>Total</span><b>${formatIDR(Store.cartTotal())}</b></div>
          <button class="btn btn-primary btn-block" id="checkout-btn" ${!items.length ? "disabled" : ""}>Lanjut ke Pembayaran</button>
        </div>
      </div>
    </section>
  `;

  document.querySelectorAll("[data-remove]").forEach(btn => {
    btn.addEventListener("click", () => { Store.removeFromCart(btn.dataset.remove); renderCart(); toast("Produk dihapus dari keranjang"); });
  });

  const co = document.getElementById("checkout-btn");
  if (co) co.addEventListener("click", () => {
    if (!Store.getUser()) { toast("Login dulu sebelum checkout"); location.hash = "#/akun"; return; }
    location.hash = "#/checkout";
  });
}

// ---------------- AKUN ----------------
function renderAccount() {
  const user = Store.getUser();

  if (user) {
    const orders = Store.getOrders();
    app.innerHTML = `
      <section class="container section">
        <div class="auth-shell" style="max-width:520px">
          <div class="profile-card">
            <div class="avatar-ring">${user.name[0].toUpperCase()}</div>
            <div>
              <h3 style="font-family:var(--font-body);font-size:18px">${user.name}</h3>
              <p style="font-size:13px">${user.email}</p>
            </div>
          </div>
          <div class="summary-row"><span>Total pembelian</span><span class="price">${orders.length} order</span></div>
          <div style="display:flex;gap:12px;margin-top:20px">
            <a href="#/riwayat" class="btn btn-ghost btn-block">Lihat Riwayat</a>
            <button class="btn btn-wine" id="logout-btn">Keluar</button>
          </div>
        </div>
      </section>
    `;
    document.getElementById("logout-btn").addEventListener("click", () => { Store.logout(); toast("Berhasil keluar"); renderAccount(); });
    return;
  }

  let tab = "login";
  function draw() {
    app.innerHTML = `
      <section class="container section">
        <div class="auth-shell">
          <div class="auth-tabs">
            <button class="auth-tab ${tab === "login" ? "active" : ""}" data-tab="login">Masuk</button>
            <button class="auth-tab ${tab === "register" ? "active" : ""}" data-tab="register">Daftar Akun</button>
          </div>
          <h2 style="font-size:22px;margin-bottom:20px">${tab === "login" ? "Selamat datang kembali" : "Buat akun baru"}</h2>
          <form id="auth-form">
            ${tab === "register" ? `<div class="field"><label>Nama</label><input type="text" name="name" required></div>` : ""}
            <div class="field"><label>Email</label><input type="email" name="email" required></div>
            <div class="field"><label>Kata Sandi</label><input type="password" name="password" required minlength="6"></div>
            <button class="btn btn-primary btn-block" type="submit">${tab === "login" ? "Masuk" : "Daftar"}</button>
          </form>
        </div>
      </section>
    `;
    document.querySelectorAll(".auth-tab").forEach(b => b.addEventListener("click", () => { tab = b.dataset.tab; draw(); }));
    document.getElementById("auth-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      if (tab === "login") {
        Store.login(fd.get("email"), fd.get("password"));
        toast("Berhasil masuk");
      } else {
        Store.register(fd.get("name"), fd.get("email"), fd.get("password"));
        toast("Akun berhasil dibuat");
      }
      renderAccount();
    });
  }
  draw();
}

// ---------------- CHECKOUT ----------------
function renderCheckout() {
  const user = Store.getUser();
  if (!user) { location.hash = "#/akun"; return; }
  const cart = Store.getCart();
  if (!cart.length) { location.hash = "#/keranjang"; return; }

  const items = cart.map(findProduct);
  const total = Store.cartTotal();

  app.innerHTML = `
    <section class="container section">
      <h1 style="font-size:26px;margin-bottom:20px">Checkout</h1>
      <div class="step-list">
        <div class="step-pill active">1 · Formulir Pembelian</div>
        <div class="step-pill">2 · Pilih Metode Bayar</div>
        <div class="step-pill">3 · Konfirmasi &amp; Bayar</div>
      </div>

      <div class="checkout-layout">
        <div class="qris-box">
          <p style="margin-bottom:16px">Scan kode di bawah menggunakan aplikasi e-wallet atau m-banking apa pun yang mendukung QRIS.</p>
          <div class="qris-code">
            <svg viewBox="0 0 100 100" fill="var(--text-faint)"><rect x="10" y="10" width="20" height="20"/><rect x="70" y="10" width="20" height="20"/><rect x="10" y="70" width="20" height="20"/><rect x="40" y="10" width="10" height="10"/><rect x="55" y="25" width="10" height="10"/><rect x="40" y="40" width="20" height="20"/><rect x="70" y="45" width="10" height="10"/><rect x="45" y="65" width="10" height="20"/><rect x="65" y="70" width="20" height="10"/></svg>
          </div>
          <div class="qris-timer" id="qris-timer">14:59</div>
          <p style="font-size:13px">Total dibayar: <b class="price" style="color:var(--gold-bright)">${formatIDR(total)}</b></p>

          <ul class="pay-instructions">
            <li>Buka aplikasi e-wallet / mobile banking</li>
            <li>Pilih menu "Scan QRIS" atau "Bayar"</li>
            <li>Pastikan nominal sesuai lalu konfirmasi</li>
          </ul>

          <button class="btn btn-primary btn-block" id="confirm-pay-btn" style="margin-top:20px">
            Saya Sudah Bayar (Simulasi Webhook)
          </button>
          <p style="font-size:11px;color:var(--text-faint);margin-top:10px">
            Di produksi, tombol ini digantikan webhook otomatis dari payment gateway QRIS lo — bukan diklik manual oleh pembeli.
          </p>
        </div>

        <div class="summary-box">
          <h4 style="font-size:15px;margin-bottom:14px;font-family:var(--font-body)">Ringkasan Pesanan</h4>
          ${items.map(p => `<div class="summary-row"><span>${p.name}</span><span class="price">${formatIDR(p.price)}</span></div>`).join("")}
          <div class="summary-total"><span>Total</span><b>${formatIDR(total)}</b></div>
        </div>
      </div>
    </section>
  `;

  document.getElementById("confirm-pay-btn").addEventListener("click", async (e) => {
    e.target.disabled = true;
    e.target.textContent = "Memproses pembayaran…";
    const order = await Store.checkoutAndGenerateLicenses(cart, user);
    toast("Pembayaran berhasil! License key sudah dibuat.");
    location.hash = "#/riwayat";
  });
}

// ---------------- RIWAYAT & DOWNLOAD ----------------
function renderHistory() {
  const user = Store.getUser();
  if (!user) { app.innerHTML = `<div class="container section empty-state">Masuk dulu untuk melihat riwayat pembelian. <a href="#/akun" style="color:var(--gold)">Masuk →</a></div>`; return; }

  const orders = Store.getOrders();

  app.innerHTML = `
    <section class="container section">
      <h1 style="font-size:26px;margin-bottom:6px">Riwayat &amp; Download</h1>
      <p style="margin-bottom:24px">Semua pembelian dan license key kamu</p>

      ${orders.length ? orders.map(o => `
        <div class="order-card">
          <div class="order-head">
            <span class="order-id">${o.id} · ${new Date(o.date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</span>
            <span class="status-pill paid">Lunas</span>
          </div>
          ${o.items.map(id => {
            const p = findProduct(id);
            const lic = o.licenses.find(l => l.productId === id);
            return `
              <div class="order-line">
                <img src="${p.thumb}" alt="${p.name}">
                <div style="flex:1">
                  <h4 style="font-size:14px;font-weight:600">${p.name}</h4>
                </div>
                <button class="btn btn-ghost btn-sm" data-download="${p.id}">Unduh</button>
              </div>
              <div class="license-key-box">
                <span>${lic ? lic.key : "-"}</span>
                <button class="copy-btn" data-copy="${lic ? lic.key : ""}">Salin</button>
              </div>
            `;
          }).join("")}
        </div>
      `).join("") : `<div class="empty-state">Belum ada pembelian. <a href="#/" style="color:var(--gold)">Jelajahi produk →</a></div>`}
    </section>
  `;

  document.querySelectorAll("[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => { navigator.clipboard.writeText(btn.dataset.copy); toast("Key disalin"); });
  });
  document.querySelectorAll("[data-download]").forEach(btn => {
    btn.addEventListener("click", () => toast("Mulai mengunduh (hubungkan ke storage file asli di produksi)"));
  });
}

// ---------------- PANEL ADMIN ----------------
function renderAdmin() {
  app.innerHTML = `
    <section class="container section admin-shell">
      <div class="admin-head">
        <div>
          <h1 style="font-size:24px">Panel Admin</h1>
          <p style="font-size:13px">Kelola produk &amp; lisensi</p>
        </div>
        <button class="btn btn-primary" id="add-product-btn">+ Tambah Produk</button>
      </div>

      <table class="admin-table">
        <thead><tr><th></th><th>Produk</th><th>Kategori</th><th>Harga</th><th>Aksi</th></tr></thead>
        <tbody>
          ${PRODUCTS.map(p => `
            <tr>
              <td><img src="${p.thumb}" alt=""></td>
              <td>${p.name}</td>
              <td>${p.category}</td>
              <td class="price">${formatIDR(p.price)}</td>
              <td class="mini-actions">
                <button data-edit="${p.id}">Edit</button>
                <button data-view-lic="${p.id}">Lisensi</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <p style="font-size:12px;color:var(--text-faint);margin-top:18px">
        Catatan: data produk saat ini masih statis (products.js). Hubungkan ke tabel Supabase <code>products</code> untuk CRUD sungguhan, dan tabel <code>licenses</code> untuk fitur revoke key.
      </p>
    </section>
  `;

  document.getElementById("add-product-btn").addEventListener("click", () => {
    openModal(`
      <h3>Tambah Produk (Preview UI)</h3>
      <div class="field"><label>Nama Produk</label><input type="text" placeholder="Nama produk"></div>
      <div class="field"><label>Kategori</label><input type="text" placeholder="Kategori"></div>
      <div class="field"><label>Harga</label><input type="number" placeholder="0"></div>
      <button class="btn btn-primary btn-block" id="modal-close-btn">Simpan (hubungkan ke Supabase)</button>
    `);
  });

  document.querySelectorAll("[data-view-lic]").forEach(btn => {
    btn.addEventListener("click", () => {
      const orders = Store.getOrders();
      const keys = orders.flatMap(o => o.licenses.filter(l => l.productId === btn.dataset.viewLic));
      openModal(`
        <h3>License Keys</h3>
        ${keys.length ? keys.map(k => `<div class="license-key-box" style="margin-bottom:8px"><span>${k.key}</span></div>`).join("") : `<p>Belum ada key untuk produk ini.</p>`}
        <button class="btn btn-ghost btn-block" id="modal-close-btn" style="margin-top:14px">Tutup</button>
      `);
    });
  });
}

function openModal(html) {
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `<div class="modal">${html}</div>`;
  document.body.appendChild(backdrop);
  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) backdrop.remove(); });
  const closeBtn = backdrop.querySelector("#modal-close-btn");
  if (closeBtn) closeBtn.addEventListener("click", () => backdrop.remove());
}

// ---------------- CART ICON ----------------
document.getElementById("cart-btn").addEventListener("click", () => location.hash = "#/keranjang");

// ---------------- INIT ----------------
updateCartBadge();
router();
