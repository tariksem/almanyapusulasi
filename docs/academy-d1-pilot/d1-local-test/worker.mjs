// Test-only, localhost worker. No remote resource configuration, secrets or production routes.
export default {
  async fetch(request, env) {
    try {
      if (request.method !== 'POST') return new Response('Not allowed', {status: 405});
      const {database, action, statements, sql, params=[]} = await request.json();
      if (!['ACADEMY','SQL_REPLAY'].includes(database)) throw new Error('Invalid local binding');
      const db = env[database];
      if (action === 'batch') {
        return Response.json(await db.batch(statements.map(s => db.prepare(s.sql).bind(...(s.params ?? [])))));
      }
      if (action === 'all') return Response.json(await db.prepare(sql).bind(...params).all());
      throw new Error('Invalid test action');
    } catch (e) {
      return Response.json({error: String(e)}, {status: 400});
    }
  }
};
