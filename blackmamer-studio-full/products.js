// products.js
// Data produk sementara (mock). Nantinya ganti fetch dari Supabase
// table `products` — struktur field dibuat supaya gampang di-swap.

const PRODUCTS = [
  {
    id: "dj-system-2deck",
    name: "DJ System — Two Deck Console",
    category: "Sistem DJ",
    price: 149000,
    originalPrice: 199000,
    badge: "Terlaris",
    thumb: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=900&q=80",
      "https://images.unsplash.com/photo-1571266028243-e4bb35879bf1?w=900&q=80",
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=900&q=80"
    ],
    description: "Sistem DJ dua deck lengkap untuk Roblox — crossfader, EQ per-track, waveform real-time, queue &amp; library, sistem vote lagu, plus auto-skip otomatis untuk track yang kena copyright block.",
    specs: [
      { k: "Tipe", v: "ModuleScript + GUI" },
      { k: "Kompatibilitas", v: "Roblox Studio 2024+" },
      { k: "Update", v: "Gratis selamanya" },
      { k: "Format", v: ".rbxm" }
    ]
  },
  {
    id: "glights-stage",
    name: "GLights — Stage Lighting System",
    category: "Efek Visual",
    price: 89000,
    thumb: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900&q=80",
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=900&q=80"
    ],
    description: "Sistem lighting panggung dengan beat-sync otomatis dan kontrol motor untuk moving head light. Cocok untuk concert experience dan club virtual.",
    specs: [
      { k: "Tipe", v: "Server Script + Rig" },
      { k: "Beat-sync", v: "Otomatis via audio analysis" },
      { k: "Update", v: "Gratis selamanya" },
      { k: "Format", v: ".rbxm" }
    ]
  },
  {
    id: "donation-fx-orbit",
    name: "Donation FX — Cinematic Orbit Camera",
    category: "Efek Visual",
    price: 129000,
    badge: "Baru",
    thumb: "https://images.unsplash.com/photo-1533167649158-6d508895b680?w=600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1533167649158-6d508895b680?w=900&q=80",
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900&q=80"
    ],
    description: "Efek spesial donasi dengan kamera orbit 360° sinematik, particle &amp; sound FX bundle server-side, dan letterbox bar client-side untuk tampilan cinematic penuh.",
    specs: [
      { k: "Tipe", v: "Server + Client Script" },
      { k: "Trigger", v: "Event donasi otomatis" },
      { k: "Update", v: "Gratis selamanya" },
      { k: "Format", v: ".rbxm" }
    ]
  },
  {
    id: "luxury-leaderboard",
    name: "Luxury Donor Leaderboard (SurfaceGui)",
    category: "UI System",
    price: 69000,
    thumb: "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=900&q=80"
    ],
    description: "Leaderboard donatur world-space dengan layout podium mewah dan navigasi scroll button, tampil di dunia game secara langsung lewat SurfaceGui.",
    specs: [
      { k: "Tipe", v: "SurfaceGui + Script" },
      { k: "Layout", v: "Podium style" },
      { k: "Update", v: "Gratis selamanya" },
      { k: "Format", v: ".rbxm" }
    ]
  },
  {
    id: "topbarplus-menu-kit",
    name: "Unified Menu Kit (TopbarPlus)",
    category: "UI System",
    price: 59000,
    thumb: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=900&q=80"
    ],
    description: "Konsolidasi banyak icon topbar jadi satu menu hamburger dengan sidebar kanan — tab Configuration, Social, Support, dan Shop dalam satu panel rapi.",
    specs: [
      { k: "Tipe", v: "ModuleScript" },
      { k: "Dependency", v: "TopbarPlus" },
      { k: "Update", v: "Gratis selamanya" },
      { k: "Format", v: ".rbxm" }
    ]
  },
  {
    id: "audio-converter-tool",
    name: "Web Audio Converter Tool (Source)",
    category: "Web Tool",
    price: 199000,
    thumb: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=900&q=80"
    ],
    description: "Source code lengkap tool konversi audio berbasis Web Audio API + lamejs, output multi-format yang dioptimasi untuk dipakai di Roblox.",
    specs: [
      { k: "Tipe", v: "File umum (ZIP source)" },
      { k: "Stack", v: "HTML / CSS / JS" },
      { k: "Lisensi", v: "Single-site use" },
      { k: "Format", v: ".zip" }
    ]
  }
];

const CATEGORIES = ["Semua", ...new Set(PRODUCTS.map(p => p.category))];

function findProduct(id) {
  return PRODUCTS.find(p => p.id === id);
}

function formatIDR(n) {
  return "Rp" + n.toLocaleString("id-ID");
}
