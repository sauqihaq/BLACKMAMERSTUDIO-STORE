// store.js
// State management sederhana pakai localStorage.
// TODO produksi: ganti bagian AUTH & ORDERS dengan Supabase
// (auth.signUp / signIn, table `orders`, dsb) — struktur fungsi
// di bawah sengaja dibuat supaya gampang di-swap tanpa ubah UI.

const LS_KEYS = {
  cart: "bms_cart",
  user: "bms_user",
  orders: "bms_orders"
};

const Store = {
  // ---------- CART ----------
  getCart() {
    return JSON.parse(localStorage.getItem(LS_KEYS.cart) || "[]");
  },
  addToCart(productId) {
    const cart = this.getCart();
    if (!cart.includes(productId)) cart.push(productId);
    localStorage.setItem(LS_KEYS.cart, JSON.stringify(cart));
    updateCartBadge();
  },
  removeFromCart(productId) {
    const cart = this.getCart().filter(id => id !== productId);
    localStorage.setItem(LS_KEYS.cart, JSON.stringify(cart));
    updateCartBadge();
  },
  clearCart() {
    localStorage.setItem(LS_KEYS.cart, "[]");
    updateCartBadge();
  },
  cartTotal() {
    return this.getCart().reduce((sum, id) => {
      const p = findProduct(id);
      return sum + (p ? p.price : 0);
    }, 0);
  },

  // ---------- AUTH ----------
  getUser() {
    const raw = localStorage.getItem(LS_KEYS.user);
    return raw ? JSON.parse(raw) : null;
  },
  register(name, email, password) {
    // MVP: simpan lokal. Ganti ke Supabase auth.signUp() saat wiring backend.
    const user = { id: "u_" + Date.now(), name, email };
    localStorage.setItem(LS_KEYS.user, JSON.stringify(user));
    return user;
  },
  login(email, password) {
    // MVP: karena belum ada backend auth, anggap login sukses & bikin sesi lokal.
    const existing = this.getUser();
    const user = existing && existing.email === email
      ? existing
      : { id: "u_" + Date.now(), name: email.split("@")[0], email };
    localStorage.setItem(LS_KEYS.user, JSON.stringify(user));
    return user;
  },
  logout() {
    localStorage.removeItem(LS_KEYS.user);
  },

  // ---------- ORDERS / LICENSES ----------
  getOrders() {
    return JSON.parse(localStorage.getItem(LS_KEYS.orders) || "[]");
  },
  saveOrder(order) {
    const orders = this.getOrders();
    orders.unshift(order);
    localStorage.setItem(LS_KEYS.orders, JSON.stringify(orders));
  },

  // Dipanggil setelah simulasi pembayaran QRIS sukses.
  // Di produksi: ini dipanggil dari WEBHOOK payment gateway (server-side),
  // bukan dari client — supaya tidak bisa dipalsukan dari browser.
  async checkoutAndGenerateLicenses(items, user) {
    const orderId = "ORD-" + Date.now();
    const licenses = [];

    for (const productId of items) {
      const product = findProduct(productId);
      try {
        // Panggil Netlify Function generate-license.
        // Ganti YOUR-SITE dan header secret sesuai konfigurasi kamu.
        const res = await fetch("/.netlify/functions/generate-license", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // PENTING: idealnya generate-license dipanggil dari server webhook
            // kamu sendiri (bukan langsung dari browser) supaya INTERNAL_API_SECRET
            // tidak terekspos ke client. Baris ini contoh untuk demo/testing lokal.
            "x-internal-secret": window.__DEMO_INTERNAL_SECRET__ || ""
          },
          body: JSON.stringify({
            product_id: product.id,
            product_name: product.name,
            buyer_id: user.id,
            buyer_email: user.email,
            order_id: orderId
          })
        });

        if (res.ok) {
          const data = await res.json();
          licenses.push({ productId: product.id, key: data.license_key });
        } else {
          // fallback demo key kalau Netlify Function belum ke-deploy/dikonfigurasi
          licenses.push({ productId: product.id, key: demoFallbackKey() });
        }
      } catch (err) {
        licenses.push({ productId: product.id, key: demoFallbackKey() });
      }
    }

    const order = {
      id: orderId,
      date: new Date().toISOString(),
      items,
      total: items.reduce((s, id) => s + (findProduct(id)?.price || 0), 0),
      status: "paid",
      licenses
    };
    this.saveOrder(order);
    this.clearCart();
    return order;
  }
};

function demoFallbackKey() {
  const seg = () => Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BMS-${seg()}-${seg()}-${seg()} (demo)`;
}

function updateCartBadge() {
  const el = document.getElementById("cart-count");
  if (el) el.textContent = Store.getCart().length;
}
