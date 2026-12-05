/** D1 binding-shaped data access, development foundation.
 * No HTTP routes, credentials, network calls, build/deploy side effects or public publisher.
 * Real D1/role permissions must be tested separately; use only an authorized injected binding.
 */
export const SQL = Object.freeze({
  claim: `UPDATE editorial_job SET state='leased',owner=?,lease_until=?,attempt=attempt+1,fencing_token=fencing_token+1
WHERE job_id=(SELECT job_id FROM editorial_job WHERE role=? AND attempt<3 AND ((state='queued' AND next_attempt<=?) OR (state='leased' AND lease_until<=?))
ORDER BY next_attempt,job_id LIMIT 1) RETURNING job_id,story_id,revision,fencing_token,attempt,lease_until`,
  ack: `UPDATE editorial_job SET state='done',owner=NULL,lease_until=NULL
WHERE job_id=? AND state='leased' AND owner=? AND fencing_token=? AND lease_until>? RETURNING job_id`,
  exhaust: `UPDATE editorial_job SET state='dead_letter',owner=NULL,lease_until=NULL
WHERE role=? AND state='leased' AND lease_until<=? AND attempt>=3 RETURNING job_id`,
  stories: `SELECT s.story_id,s.category_id,s.sub_id,s.format_id,s.series_id,s.geography,s.fixture,r.revision,r.digest,r.created_at,
    l.locale,l.title,l.teaser,l.blocks_json,l.path
    FROM story s JOIN story_revision r USING(story_id) JOIN story_locale l USING(story_id,revision)
    WHERE s.fixture=1 AND r.sealed=1 AND r.revision=(SELECT max(x.revision) FROM story_revision x WHERE x.story_id=s.story_id)
    ORDER BY s.story_id,l.locale`,
  categories: 'SELECT category_id,label_tr,label_de FROM category ORDER BY category_id',
  subcategories: 'SELECT category_id,sub_id,label_tr,label_de,activation FROM subcategory ORDER BY category_id,sub_id',
  series: 'SELECT series_id,label_tr,label_de FROM series ORDER BY series_id',
  questions: `SELECT q.story_id,q.revision,q.question_id,q.kind,q.text_tr,q.text_de,q.explanation_tr,q.explanation_de
    FROM question q JOIN story s USING(story_id) JOIN story_revision r USING(story_id,revision)
    WHERE s.fixture=1 AND r.sealed=1 AND q.revision=(SELECT max(x.revision) FROM story_revision x WHERE x.story_id=q.story_id)
    ORDER BY q.story_id,q.question_id`,
  options: `SELECT o.story_id,o.revision,o.question_id,o.option_id,o.text_tr,o.text_de,o.art_ref,o.alt_tr,o.alt_de
    FROM option_choice o JOIN story s USING(story_id) JOIN story_revision r USING(story_id,revision)
    WHERE s.fixture=1 AND r.sealed=1 AND o.revision=(SELECT max(x.revision) FROM story_revision x WHERE x.story_id=o.story_id)
    ORDER BY o.story_id,o.question_id,o.option_id`,
  answers: `SELECT a.story_id,a.revision,a.question_id,a.option_id
    FROM answer_key a JOIN story s USING(story_id) JOIN story_revision r USING(story_id,revision)
    WHERE s.fixture=1 AND r.sealed=1 AND a.revision=(SELECT max(x.revision) FROM story_revision x WHERE x.story_id=a.story_id)
    ORDER BY a.story_id,a.question_id`,
  fixtureConfig: 'SELECT config_json FROM fixture_ui_config WHERE singleton=1',
  fixturePresentation: `SELECT p.story_id,p.revision,p.presentation_json
    FROM fixture_story_ui p JOIN story s USING(story_id) JOIN story_revision r USING(story_id,revision)
    WHERE s.fixture=1 AND r.sealed=1 AND p.revision=(SELECT max(x.revision) FROM story_revision x WHERE x.story_id=p.story_id)
    ORDER BY p.story_id`,
  eligible: 'SELECT story_id,revision,digest,policy_version FROM structurally_eligible_revision ORDER BY story_id',
});
const roles = new Set(['scout','studio','editor','publisher','watchdog']);
function integer(n,label) { if(!Number.isSafeInteger(n)||n<0) throw new TypeError(label); return n; }
function token(x,label){ if(typeof x!=='string'||!x.trim()||x.length>180) throw new TypeError(label);return x; }
function roleCheck(role){if(!roles.has(role)) throw new TypeError('role');}
function statement(db,sql,...params){const q=db.prepare(sql);return params.length?q.bind(...params):q;}
function rows(res){if(!res||res.success!==true||!Array.isArray(res.results))throw new Error('D1 query failed');return res.results;}
export function createRepository(db){
  if(typeof db?.prepare!=='function'||typeof db?.batch!=='function')throw new TypeError('D1 binding required');
  const fixtureKeys=['stories','categories','subcategories','series','questions','options','answers'];
  async function snapshot(keys){
    const results=await db.batch(keys.map(k=>statement(db,SQL[k])));
    if(!Array.isArray(results)||results.length!==keys.length)throw new Error('incomplete snapshot');
    return Object.fromEntries(keys.map((k,i)=>[k,rows(results[i])]));
  }
  return Object.freeze({
    async claimJob({role,owner,now,leaseSeconds=60}){
      roleCheck(role);token(owner,'owner');integer(now,'now');integer(leaseSeconds,'leaseSeconds');
      if(leaseSeconds<1||leaseSeconds>3600||!Number.isSafeInteger(now+leaseSeconds))throw new RangeError('lease');
      const result=await statement(db,SQL.claim,owner,now+leaseSeconds,role,now,now).first();
      return result??null;
    },
    async ackJob({jobId,owner,fencingToken,now}){
      token(jobId,'jobId');token(owner,'owner');integer(fencingToken,'fencingToken');integer(now,'now');
      return (await statement(db,SQL.ack,jobId,owner,fencingToken,now).first())??null;
    },
    async exhaustJobs({role,now}){
      roleCheck(role);integer(now,'now');return rows(await statement(db,SQL.exhaust,role,now).all());
    },
    async readFixturePreview(){
      // One D1-managed batch; never export non-fixture editorial rows or evidence.
      return snapshot(fixtureKeys);
    },
    async readFixtureV31Preview(){
      return snapshot([...fixtureKeys,'fixtureConfig','fixturePresentation']);
    },
    async inspectStructuralEligibility(){
      // Diagnostic, not authorization or a publish function.
      return rows(await statement(db,SQL.eligible).all());
    }
  });
}
