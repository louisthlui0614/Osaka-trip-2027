export async function onRequestGet({ env }) {
  try {
    const row = await env.DB.prepare(
      'SELECT payload, updated_at FROM trip_state WHERE trip_id = ?'
    )
      .bind('osaka-2027')
      .first();

    if (!row || !row.payload || row.payload === '{}') {
      return Response.json({ state: null, updatedAt: null });
    }

    return Response.json({
      state: JSON.parse(row.payload),
      updatedAt: row.updated_at
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    if (!body || typeof body.state !== 'object' || body.state === null) {
      return Response.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const updatedAt = new Date().toISOString();
    const serialized = JSON.stringify(body.state);

    await env.DB.prepare(
      `INSERT INTO trip_state (trip_id, payload, updated_at)
       VALUES ('osaka-2027', ?, ?)
       ON CONFLICT(trip_id) DO UPDATE SET
         payload = excluded.payload,
         updated_at = excluded.updated_at`
    )
      .bind(serialized, updatedAt)
      .run();

    return Response.json({ ok: true, updatedAt });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}