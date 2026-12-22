const STATE_KEY = 'bgz_central_state_v1';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return res.status(500).json({ error: 'Missing KV credentials' });
  }

  try {
    if (req.method === 'GET') {
      const response = await fetch(`${url}/get/${encodeURIComponent(STATE_KEY)}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store'
      });
      const data = await response.json();
      if (data.result == null) return res.status(200).json({ state: null });
      const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
      return res.status(200).json({ state: parsed });
    }

    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body);
        } catch (_) {
          return res.status(400).json({ error: 'Invalid JSON' });
        }
      }
      if (!body || typeof body !== 'object' || !body.state) {
        return res.status(400).json({ error: 'Missing state' });
      }

      const setRes = await fetch(`${url}/set/${encodeURIComponent(STATE_KEY)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(JSON.stringify(body.state))
      });
      if (!setRes.ok) {
        return res.status(500).json({ error: 'Failed to save to KV' });
      }

      return res.status(200).json({ ok: true, state: body.state });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
