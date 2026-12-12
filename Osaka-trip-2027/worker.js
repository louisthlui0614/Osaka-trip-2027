export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/trip') {
      if (request.method === 'GET') {
        const row = await env.DB.prepare(
          'SELECT payload, updated_at FROM trip_state WHERE trip_id = ?'
        ).bind('osaka-2027').first();

        if (!row || !row.payload || row.payload === '{}') {
          return Response.json({ state: null, updatedAt: null });
        }
        return Response.json({
          state: JSON.parse(row.payload),
          updatedAt: row.updated_at
        });
      }

      if (request.method === 'POST') {
        const body = await request.json();
        const updatedAt = new Date().toISOString();
        await env.DB.prepare(
          `INSERT INTO trip_state (trip_id, payload, updated_at)
           VALUES ('osaka-2027', ?, ?)
           ON CONFLICT(trip_id) DO UPDATE SET
             payload = excluded.payload,
             updated_at = excluded.updated_at`
        ).bind(JSON.stringify(body.state), updatedAt).run();

        return Response.json({ ok: true, updatedAt });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
