-- ============================================
-- BLACKMAMER STUDIO - LICENSE SYSTEM SCHEMA
-- Jalankan ini di Supabase SQL Editor
-- ============================================

create table if not exists licenses (
  id uuid primary key default gen_random_uuid(),
  license_key text unique not null,
  product_id text not null,
  product_name text,
  buyer_id text not null,           -- id user pembeli (dari tabel users kamu)
  buyer_email text,
  status text not null default 'active',  -- 'active' | 'revoked'
  order_id text,                    -- referensi ke order/pembayaran QRIS
  created_at timestamptz not null default now(),
  last_validated_at timestamptz,
  validation_count int not null default 0
);

-- index biar pencarian key cepat
create index if not exists idx_licenses_key on licenses (license_key);
create index if not exists idx_licenses_product on licenses (product_id);
create index if not exists idx_licenses_buyer on licenses (buyer_id);

-- ============================================
-- Opsional: log setiap kali key divalidasi
-- Berguna buat deteksi abuse (key yang sama
-- dipakai dari banyak game/place_id berbeda)
-- ============================================
create table if not exists license_validation_logs (
  id uuid primary key default gen_random_uuid(),
  license_key text not null,
  place_id text,          -- Roblox PlaceId yang manggil
  game_id text,           -- Roblox GameId (server instance)
  success boolean not null,
  reason text,
  created_at timestamptz not null default now()
);

create index if not exists idx_logs_key on license_validation_logs (license_key);
