const crypto = require('crypto');

function verifyTelegramInitData(initData, botToken) {
  if (!initData) return { ok: false, reason: 'empty_init_data' };
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return { ok: false, reason: 'no_hash' };
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a,b]) => a.localeCompare(b))
    .map(([k,v]) => `${k}=${v}`)
    .join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(process.env.BOT_TOKEN).digest();
  const calcHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  const ok = crypto.timingSafeEqual(Buffer.from(calcHash), Buffer.from(hash));
  if (!ok) return { ok: false, reason: 'bad_hash' };

  const data = {};
  for (const [k, v] of params.entries()) {
    try { data[k] = JSON.parse(v); } catch { data[k] = v; }
  }
  return { ok: true, data };
}

module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return res.status(405).json({ ok:false, error:'method_not_allowed' });
    if (!process.env.BOT_TOKEN) return res.status(500).json({ ok:false, error:'server_misconfig' });

    const initData = (req.body && req.body.initData) || '';
    const v = verifyTelegramInitData(initData);
    if (!v.ok) return res.status(401).json({ ok:false, error:v.reason });

    const tgUser = v.data.user || {};
    if (!tgUser.id) return res.status(400).json({ ok:false, error:'no_user' });

    const profile = {
      id: 'volatile-' + tgUser.id,
      telegramId: tgUser.id,
      username: tgUser.username || null,
      firstName: tgUser.first_name || 'User',
      lastName: tgUser.last_name || null,
      photoUrl: tgUser.photo_url || null,
      points: 0, visits: 0, tier: 'starter'
    };

    return res.status(200).json({ ok:true, token:'', profile });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ ok:false, error:'server_error' });
  }
};