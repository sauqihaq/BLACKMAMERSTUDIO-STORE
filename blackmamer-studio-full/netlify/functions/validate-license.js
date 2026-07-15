// netlify/functions/validate-license.js
//
// Dipanggil dari ROBLOX (via HttpService:RequestAsync) untuk cek
// apakah license key valid buat product_id tertentu.
//
// ENV VARS wajib:
//   SUPABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY
//   ROBLOX_API_SECRET   <- secret yang cuma diketahui script Roblox lo,
//                           dikirim lewat header x-roblox-secret

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ valid: false, reason: 'method_not_allowed' }) };
  }

  // Proteksi dasar: hanya request dari game Roblox lo yang punya secret ini
  const secret = event.headers['x-roblox-secret'];
  if (secret !== process.env.ROBLOX_API_SECRET) {
    return {
      statusCode: 401,
      body: JSON.stringify({ valid: false, reason: 'unauthorized' }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ valid: false, reason: 'bad_request' }) };
  }

  const { key, product_id, place_id, game_id } = body;

  if (!key || !product_id) {
    return {
      statusCode: 400,
      body: JSON.stringify({ valid: false, reason: 'missing_fields' }),
    };
  }

  try {
    const { data: license, error } = await supabase
      .from('licenses')
      .select('*')
      .eq('license_key', key)
      .single();

    let result;

    if (error || !license) {
      result = { valid: false, reason: 'key_not_found' };
    } else if (license.status === 'revoked') {
      result = { valid: false, reason: 'key_revoked' };
    } else if (license.product_id !== product_id) {
      result = { valid: false, reason: 'product_mismatch' };
    } else {
      result = {
        valid: true,
        product_id: license.product_id,
        buyer_id: license.buyer_id,
      };

      // update statistik pemakaian (tidak menghambat response kalau gagal)
      supabase
        .from('licenses')
        .update({
          last_validated_at: new Date().toISOString(),
          validation_count: (license.validation_count || 0) + 1,
        })
        .eq('license_key', key)
        .then(() => {})
        .catch(() => {});
    }

    // log setiap validasi (fire and forget, gak nge-block response)
    supabase
      .from('license_validation_logs')
      .insert({
        license_key: key,
        place_id: place_id ? String(place_id) : null,
        game_id: game_id ? String(game_id) : null,
        success: result.valid,
        reason: result.reason || null,
      })
      .then(() => {})
      .catch(() => {});

    return {
      statusCode: 200,
      body: JSON.stringify(result),
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      body: JSON.stringify({ valid: false, reason: 'internal_error' }),
    };
  }
};
