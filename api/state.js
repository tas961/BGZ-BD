let sharedState = null;

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'GET') {
    return res.status(200).json({ state: sharedState });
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
      return res.status(400).json({ error: 'Missing state payload' });
    }
    sharedState = body.state;
    return res.status(200).json({ ok: true, state: sharedState });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
