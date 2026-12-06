"""Non-destructive, local Schema v2 round-trip proof of concept."""
import argparse, hashlib, json, re, sqlite3
from pathlib import Path
ROOT=Path(__file__).resolve().parent
def dump(v):
    return json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False)
def canonical_sha(v):
    return hashlib.sha256(dump(v).encode()).hexdigest()
def blob_sha(raw):
    return hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()
def split(d, names):
    return {k:v for k,v in d.items() if k not in names},[k for k in names if k in d]
def insert(db, table, **row):
    db.execute(f"INSERT INTO {table} ({','.join(row)}) VALUES ({','.join('?' for _ in row)})",tuple(row.values()))
def query(db, sql, *params):
    return db.execute(sql,params).fetchall()
def objects(db, table, where, *args):
    return [json.loads(r[0]) for r in query(db,f"SELECT payload_json FROM {table} WHERE {where} ORDER BY position",*args)]
def import_questions(db, ver, qs, kind, lesson_id=None, review_day=None):
    for i,q in enumerate(qs):
        insert(db,'exercises',version_id=ver,id=q['id'],kind=kind,lesson_id=lesson_id,review_day=review_day,position=i,type=q['type'],payload_json=dump(q))
def import_unit(db,d,source_sha):
    root, fields=split(d,['lessons','audio','project','test','reviews','grammarTopics','steps','turkishReadings','testPass'])
    sha=canonical_sha(d)
    ver=f"{d['id']}:{sha}"
    insert(db,'content_versions',id=ver,unit_id=d['id'],schema_version=d['schemaVersion'],content_sha256=sha,source_blob_sha=source_sha,metadata_json=dump(root),fields_json=dump(fields))
    for i,l in enumerate(d.get('lessons',[])):
        payload,l_fields=split(l,['blocks','vocab','exercises'])
        insert(db,'lessons',version_id=ver,id=l['id'],position=i,payload_json=dump(payload),fields_json=dump(l_fields))
        for k,b in enumerate(l.get('blocks',[])):
            insert(db,'learning_blocks',version_id=ver,lesson_id=l['id'],id=b['id'],position=k,payload_json=dump(b))
        for k,v in enumerate(l.get('vocab',[])):
            insert(db,'vocabulary',version_id=ver,lesson_id=l['id'],position=k,payload_json=dump(v))
        import_questions(db,ver,l.get('exercises',[]),'lesson',lesson_id=l['id'])
    for i,a in enumerate(d.get('audio',[])):
        insert(db,'media_assets',version_id=ver,id=a['id'],position=i,src=a['src'],sha256=a['sha256'],payload_json=dump(a))
    for i,g in enumerate(d.get('grammarTopics',[])):
        insert(db,'grammar_topics',version_id=ver,position=i,payload_json=dump(g))
    for i,s in enumerate(d.get('steps',[])):
        insert(db,'unit_steps',version_id=ver,id=s['id'],position=i,payload_json=dump(s))
    for k,v in d.get('turkishReadings',{}).items():
        insert(db,'pronunciations',version_id=ver,german_text=k,turkish_reading=v)
    if 'project' in d:
        insert(db,'projects',version_id=ver,payload_json=dump(d['project']))
    if 'testPass' in d:
        insert(db,'assessments',version_id=ver,pass_score=d['testPass'])
    import_questions(db,ver,d.get('test',[]),'test')
    for i,r in enumerate(d.get('reviews',[])):
        insert(db,'reviews',version_id=ver,day=r['day'],position=i,payload_json=dump({k:v for k,v in r.items() if k!='exercises'}))
        import_questions(db,ver,r['exercises'],'review',review_day=r['day'])
    return ver
def export_unit(db,ver):
    root,fields=query(db,'SELECT metadata_json,fields_json FROM content_versions WHERE id=?',ver)[0]
    d,fields=json.loads(root),json.loads(fields)
    if 'lessons' in fields:
        d['lessons']=[]
        for lid,ljson,lf in query(db,'SELECT id,payload_json,fields_json FROM lessons WHERE version_id=? ORDER BY position',ver):
            l,lf=json.loads(ljson),json.loads(lf)
            if 'blocks' in lf: l['blocks']=objects(db,'learning_blocks','version_id=? AND lesson_id=?',ver,lid)
            if 'vocab' in lf: l['vocab']=objects(db,'vocabulary','version_id=? AND lesson_id=?',ver,lid)
            if 'exercises' in lf: l['exercises']=objects(db,'exercises',"version_id=? AND lesson_id=? AND kind='lesson'",ver,lid)
            d['lessons'].append(l)
    for key,table in [('audio','media_assets'),('grammarTopics','grammar_topics'),('steps','unit_steps')]:
        if key in fields: d[key]=objects(db,table,'version_id=?',ver)
    if 'turkishReadings' in fields:
        d['turkishReadings']=dict(query(db,'SELECT german_text,turkish_reading FROM pronunciations WHERE version_id=?',ver))
    if 'project' in fields: d['project']=json.loads(query(db,'SELECT payload_json FROM projects WHERE version_id=?',ver)[0][0])
    if 'testPass' in fields: d['testPass']=query(db,'SELECT pass_score FROM assessments WHERE version_id=?',ver)[0][0]
    if 'test' in fields: d['test']=objects(db,'exercises',"version_id=? AND kind='test'",ver)
    if 'reviews' in fields:
        d['reviews']=[]
        for day,payload in query(db,'SELECT day,payload_json FROM reviews WHERE version_id=? ORDER BY position',ver):
            r=json.loads(payload)
            r['exercises']=objects(db,'exercises',"version_id=? AND kind='review' AND review_day=?",ver,day)
            d['reviews'].append(r)
    return d
def validate_refs(d):
    audio={a['id'] for a in d['audio']}
    assert len(audio)==len(d['audio'])
    ids=set()
    for l in d['lessons']:
        local={q['id'] for q in l['exercises']}
        assert len(local)==len(l['exercises'])
        assert not ids.intersection(local)
        ids|=local
        assert set(l.get('audio',[]))<=audio
        for b in l.get('blocks',[]):
            assert set(b.get('audioIds',[]))<=audio
            assert set(b.get('exerciseIds',[]))<=local
    for q in d['test']+[q for r in d['reviews'] for q in r['exercises']]:
        assert q['id'] not in ids
        ids.add(q['id'])
    for q in [q for l in d['lessons'] for q in l['exercises']]+d['test']+[q for r in d['reviews'] for q in r['exercises']]:
        if q.get('audio'): assert q['audio'] in audio, (q['id'],q['audio'])
        if 'optionIds' in q:
            assert len(q['optionIds'])==len(set(q['optionIds']))
            assert len(q['optionIds'])==len(q['options'])
    assert d['testPass']<=len(d['test'])
def import_curriculum(db, raw, catalog):
    source_sha=blob_sha(raw)
    level_counts={}
    audio_count=0
    for line in raw.decode('utf-8').splitlines():
        if not re.match(r'^\| (A1|A2|B1|B2)-\d{2} \|',line):
            continue
        unit,topic,focus,dialogue,audio=[x.strip() for x in line.strip(' |').split('|')]
        level,number=unit.split('-')
        paths=[x.strip() for x in audio.split(',')]
        assert len(paths)==5
        insert(db,'curriculum_plan',program_id='german',unit_id=unit,level_id=level.lower(),unit_number=int(number),topic_tr=topic,grammar_focus=focus,dialogue=dialogue,source_blob_sha=source_sha)
        for i,path in enumerate(paths):
            assert path.endswith('.mp3')
            insert(db,'curriculum_audio_plan',program_id='german',unit_id=unit,position=i,source_path=path)
            audio_count+=1
        level_counts[level.lower()]=level_counts.get(level.lower(),0)+1
    assert level_counts=={l['id']:l['total'] for l in catalog['levels']}
    return {'level_counts':level_counts,'audio_paths':audio_count,'source_blob_sha':source_sha,'source_status':'curriculum draft reference; not publication'}
def run(fixtures, dbfile, output):
    if dbfile.exists(): raise SystemExit(f"Refusing to overwrite: {dbfile}")
    db=sqlite3.connect(dbfile)
    db.execute('PRAGMA foreign_keys=ON')
    db.executescript((ROOT/'001_content.sql').read_text())
    output.mkdir(parents=True,exist_ok=True)
    catalog=json.loads((fixtures/'catalog.json').read_text())
    report={'units':[],'planned_level_total':sum(l['total'] for l in catalog['levels'])}
    with db:
        insert(db,'programs',id='german',title=dump({'tr':'Almanca Akademisi','en':'German Academy','de':'Deutsch-Akademie'}))
        for i,l in enumerate(catalog['levels']):
            insert(db,'levels',program_id='german',id=l['id'],position=i,catalog_json=dump(l))
        report['curriculum_plan']=import_curriculum(db,(fixtures/'curriculum.md').read_bytes(),catalog)
        for i,u in enumerate(catalog['units']):
            insert(db,'units',id=u['id'],program_id='german',level_id=u['level'],position=i,slug=u['slug'],source_status=u['status'],catalog_json=dump(u))
        for u in catalog['units']:
            if u['status']!='available': continue
            raw=(fixtures/Path(u['json']).name).read_bytes()
            d=json.loads(raw)
            assert d['id']==u['id'] and d['schemaVersion']==2
            validate_refs(d)
            ver=import_unit(db,d,blob_sha(raw))
            exported=export_unit(db,ver)
            assert d==exported and canonical_sha(d)==canonical_sha(exported), f'Round-trip failed: {u["id"]}'
            validate_refs(exported)
            (output/(u['id']+'.json')).write_text(json.dumps(exported,ensure_ascii=False,indent=2)+'\n')
            item={'id':u['id'],'blob_sha':blob_sha(raw),'canonical_sha256':canonical_sha(d),'result':'pass'}
            report['units'].append(item)
            insert(db,'quality_checks',version_id=ver,check_name='local_schema_v2_roundtrip',result='pass',evidence_json=dump(item))
    assert not query(db,'PRAGMA foreign_key_check')
    assert query(db,'PRAGMA integrity_check')==[('ok',)]
    rebuilt_catalog={'levels':[json.loads(r[0]) for r in query(db,'SELECT catalog_json FROM levels ORDER BY position')],'units':[json.loads(r[0]) for r in query(db,'SELECT catalog_json FROM units ORDER BY position')]}
    assert rebuilt_catalog==catalog
    report['catalog_roundtrip']='pass'
    report['counts']={t:query(db,f'SELECT count(*) FROM {t}')[0][0] for t in ['levels','units','content_versions','lessons','learning_blocks','vocabulary','grammar_topics','media_assets','pronunciations','exercises','assessments','reviews','projects','unit_steps','quality_checks','publications','production_jobs','curriculum_plan','curriculum_audio_plan']}
    report['integrity_check']='ok'
    report['foreign_key_check']='ok'
    report['production']='untouched'
    report['limitations']=['SQLite local test; D1 remote execution untested','Existing asset metadata preserved; MP3 bytes not fetched or altered','Browser and full production QA not rerun','No staging or C1/C2 changes']
    (output/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(report,ensure_ascii=False,indent=2))
    db.close()
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--fixtures',type=Path,required=True)
    p.add_argument('--db',type=Path,required=True)
    p.add_argument('--output',type=Path,required=True)
    a=p.parse_args()
    run(a.fixtures,a.db,a.output)
