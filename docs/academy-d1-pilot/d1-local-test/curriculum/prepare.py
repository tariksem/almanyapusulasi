"""Generate exact local planned-slot specs and read-only author briefs from pinned inputs.
No AI calls, automatic author jobs, production catalog edits, audio generation or publication.
"""
import argparse, json, sqlite3, sys, re, hashlib, unicodedata
from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
sys.path.insert(0,str(ROOT))
import migrate

def read(path):return json.loads(path.read_text())
def canonical(v):return migrate.canonical_sha(v)
def digest(b):return hashlib.sha256(b).hexdigest()
def slug(s):
    s=unicodedata.normalize('NFKD',s.lower().replace('ı','i')).encode('ascii','ignore').decode()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')
def prepare(source,fixtures):
    for f in read(ROOT/'sources.json')['files']:
        assert migrate.blob_sha((fixtures/f['fixture']).read_bytes())==f['blob_sha'],f['fixture']
    pins=read(HERE.parent/'pipeline/pinned-sources.json')
    required=['almanca-akademisi-demo/MP3_SHA256.json','almanca-akademisi-demo/dinleme-v15-kaynak.json','almanca-akademisi-demo/dinleme-v17-kalite.json','almanca/reference/schema.mjs','almanca/reference/README.md']
    # Preserve the exact pinned source of rules and audio metadata; no actual MP3 read by this tool.
    by_path={f['path']:f['blob_sha'] for f in pins['files']}
    for p in required:
        assert migrate.blob_sha((source/p).read_bytes())==by_path[p],p
    catalog=read(fixtures/'catalog.json')
    db=sqlite3.connect(':memory:');db.row_factory=sqlite3.Row;db.execute('PRAGMA foreign_keys=ON');db.executescript((ROOT/'001_content.sql').read_text())
    migrate.insert(db,'programs',id='german',title=migrate.dump(dict(tr='Almanca',en='German',de='Deutsch')))
    for i,l in enumerate(catalog['levels']):migrate.insert(db,'levels',program_id='german',id=l['id'],position=i,catalog_json=migrate.dump(l))
    for i,u in enumerate(catalog['units']):migrate.insert(db,'units',id=u['id'],program_id='german',level_id=u['level'],position=i,slug=u['slug'],source_status=u['status'],catalog_json=migrate.dump(u))
    migrate.import_curriculum(db,(fixtures/'curriculum.md').read_bytes(),catalog)
    translations=read(HERE/'title-translations.json')
    existing={u['id']:u for u in catalog['units']}
    metadata=source/'almanca-akademisi-demo'
    manifest={r['file']:r['sha256'] for r in read(metadata/'MP3_SHA256.json')}
    raw=read(metadata/'dinleme-v15-kaynak.json')['base_lessons']+read(metadata/'dinleme-v17-kalite.json')['scenarios']
    by_audio={a['audio_path']:a for a in raw}
    specs=[];briefs=[];audio_seen=set()
    offsets={l['id']:sum(x['total'] for x in catalog['levels'][:i]) for i,l in enumerate(catalog['levels'])}
    for r in db.execute('SELECT p.* FROM curriculum_plan p JOIN levels l ON p.program_id=l.program_id AND p.level_id=l.id ORDER BY l.position,p.unit_number'):
        r=dict(r);uid=r['unit_id'];level=r['level_id'];num=r['unit_number'];status='held' if uid=='A1-05' else 'existing' if existing.get(uid,{}).get('status')=='available' else 'planned'
        if uid not in existing:
            en,de=translations[uid]; entry=dict(id=uid,number=f'{num:02}',level=level,slug=f'unite-{num:02}-{slug(r["topic_tr"])}',status='planned',title=dict(tr=r['topic_tr'],en=en,de=de))
            specs.append(dict(unit_id=uid,program_id=r['program_id'],level_id=level,position=offsets[level]+num-1,slug=entry['slug'],catalog_json=migrate.dump(entry),plan_source_blob_sha=r['source_blob_sha']))
        else:entry=existing[uid]
        assert entry['title']['tr']==r['topic_tr'],uid
        audio=[]
        for a in db.execute('SELECT * FROM curriculum_audio_plan WHERE unit_id=? AND program_id=? ORDER BY position',(uid,r['program_id'])):
            path=a['source_path']; assert path not in audio_seen,path;audio_seen.add(path); m=by_audio[path];sha=manifest[path];assert sha==m['audio_sha256'],path
            assert m['transcript'] and m['audio_duration_seconds']>0 and re.fullmatch('[a-f0-9]{64}',sha)
            audio.append(dict(path=path,sha256=sha,seconds=m['audio_duration_seconds'],transcript=m['transcript'],transcript_sha256=digest(m['transcript'].encode()),original_metadata_id=m['id']))
        assert len(audio)==5,uid
        if status=='planned':
            brief=dict(unit_id=uid,disposition=status,source_commit=pins['commit'],curriculum_blob_sha=r['source_blob_sha'],level=level,catalog=entry,grammar_focus=r['grammar_focus'],communication_dialogue=r['dialogue'],audio=audio,contract=dict(schema_version=2,locales=['tr','en','de'],rules_file='almanca/reference/README.md',rules_blob_sha=by_path['almanca/reference/README.md'],normalizer_blob_sha=by_path['almanca/reference/schema.mjs'],design='D.3.2',original_audio_only=True,authoring='manual explicit draft; no automatic enqueue or publication',required='Follow pinned reference README exactly; unique original content and independent review, stable option IDs, TR readings only in teaching, active recall and integration, unit test and review at 1/3/7 days.'))
            briefs.append(brief)
    assert set(translations)=={s['unit_id'] for s in specs}
    assert len(specs)==42 and len(briefs)==49 and len(audio_seen)==270
    assert len({(s['level_id'],s['slug']) for s in specs})==42
    return dict(source_commit=pins['commit'],specs=specs,briefs=briefs,all_audio_reference_count=len(audio_seen))

def main():
    p=argparse.ArgumentParser();p.add_argument('pinned_source',type=Path);p.add_argument('fixtures',type=Path);p.add_argument('output',type=Path);p.add_argument('--unit');args=p.parse_args()
    o=prepare(args.pinned_source,args.fixtures)
    if args.unit:
        item=next((x for x in o['briefs'] if x['unit_id']==args.unit),None)
        if item is None:raise ValueError('Unit is not eligible for a new author brief')
        o=item
    else:
        o={**o,'briefs':[dict(unit_id=b['unit_id'],title=b['catalog']['title'],grammar_focus=b['grammar_focus'],dialogue=b['communication_dialogue'],brief_sha256=canonical(b),audio=[{k:v for k,v in a.items() if k!='transcript'} for a in b['audio']]) for b in o['briefs']]}
    with args.output.open('x',encoding='utf-8') as f:json.dump(o,f,ensure_ascii=False,indent=2);f.write('\n')
if __name__=='__main__':main()
