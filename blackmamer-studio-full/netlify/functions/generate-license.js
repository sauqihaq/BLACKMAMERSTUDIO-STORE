// netlify/functions/generate-license.js
//
// Dipanggil dari WEBSITE lo (bukan dari Roblox) setelah webhook
// pembayaran QRIS konfirmasi sukses. Generate license key unik
// dan simpan ke Supabase.
//
// ENV VARS yang wajib di-set di Netlify (Site settings > Environment variables):
//   SUPABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY   <- pakai service_role key, BUKAN anon key
//   INTERNAL_API_SECRET         <- secret buat proteksi endpoint ini (biar cuma
//                                   backend/webhook lo sendiri yang bisa manggil)

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

function generateLicenseKey() {
  const segment = () =>
    Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BMS-${segment()}-${segment()}-${segment()}`;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  // Proteksi: hanya backend/webhook internal lo yang boleh manggil ini
  const authHeader = event.headers['x-internal-secret'];
  if (authHeader !== process.env.INTERNAL_API_SECRET) {
    return { statusCode: 401, body: JSON.stringify({ error: 'unauthorized' }) };
  }

  try {
    const { product_id, product_name, buyer_id, buyer_email, order_id } =
      JSON.parse(event.body);

    if (!product_id || !buyer_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'product_id dan buyer_id wajib diisi' }),
      };
    }

    // generate key unik, retry kalau kebetulan collision (sangat jarang)
    let key;
    let inserted = null;
    for (let attempt = 0; attempt < 5 && !inserted; attempt++) {
      key = generateLicenseKey();
      const { data, error } = await supabase
        .from('licenses')
        .insert({
          license_key: key,
          product_id,
          product_name,
          buyer_id,
          buyer_email,
          order_id,
          status: 'active',
        })
        .select()
        .single();

      if (!error) inserted = data;
      else if (error.code !== '23505') throw error; // 23505 = unique violation, retry
    }

    if (!inserted) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'gagal generate key unik, coba lagi' }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        license_key: inserted.license_key,
        product_id: inserted.product_id,
      }),
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'internal_error', detail: err.message }),
    };
  }
};
