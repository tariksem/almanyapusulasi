// localhost-only test adapter. Do not deploy. The SQL action is for fixtures/assertions only.
import * as workflow from './service.mjs';
const allowed=new Set(['plan','registerCandidate','enqueue','claimNext','renew','finish','retry','submitDraft','readDraft','recordGate','gateStatus','approvePreview','selectPreview','currentPreview']);
export default {
  async fetch(request,env) {
    try {
      if(request.method!=='POST') return new Response('Not allowed',{status:405});
      const {action,input={},sql,params=[],statements}=await request.json();
      const db=env.ACADEMY_WORKFLOW;
      if(action==='fixtureBatch') return Response.json(await db.batch(statements.map(s=>db.prepare(s.sql).bind(...(s.params??[])))));
      if(action==='fixtureQuery') return Response.json(await db.prepare(sql).bind(...params).all());
      if(!allowed.has(action)) throw new Error('unknown pilot action');
      return Response.json(await workflow[action](db,input));
    } catch(e) {return Response.json({error:String(e)},{status:400});}
  }
};
