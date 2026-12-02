"""Scoped two-locale sitemap policy regression, all records synthetic/non-published."""
import importlib, json, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
normalizer=importlib.import_module('normalize-hreflang')
from magazine_locale_policy import SITE
class Tests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup);self.root=Path(self.temp.name)
        self.rows=[
            {'group':'story:synthetic','locale':'tr','path':'/pusulamix/yazi/synthetic/','fixture':False,'indexable':True},
            {'group':'story:synthetic','locale':'de','path':'/de/pusulamix/artikel/synthetic/','fixture':False,'indexable':True}]
        self.pm=[row['path'] for row in self.rows];self.legacy=['/blue-card/','/de/blue-card/','/en/blue-card/','/almanca-akademisi-demo/']
    def build(self,paths,manifest=None):
        (self.root/'sitemap-index.xml').write_text('<sitemapindex><sitemap><loc>'+SITE+'/sitemap-test.xml</loc></sitemap></sitemapindex>')
        (self.root/'sitemap-test.xml').write_text('<urlset>'+''.join('<url><loc>'+SITE+p+'</loc></url>' for p in paths)+'</urlset>')
        for path in paths:
            p=self.file(path);p.parent.mkdir(parents=True,exist_ok=True)
            locale='en' if path.startswith('/en/') else 'de' if path.startswith('/de/') else 'tr'
            p.write_text(f'<html lang="{locale}"><head><link rel="canonical" href="{SITE+path}"></head><body><main>Synthetic test only</main></body></html>')
        if manifest is not None:(self.root/'pusulamix-public-routes.json').write_text(json.dumps(manifest))
    def file(self,path):return self.root/path.strip('/')/'index.html'
    def test_scoped_pair(self):
        self.build(self.legacy+self.pm,self.rows);self.assertEqual(normalizer.run(self.root,True),5)
        for path in self.pm:
            h=self.file(path).read_text()
            self.assertIn('hreflang="tr"',h);self.assertIn('hreflang="de"',h);self.assertNotIn('hreflang="en"',h)
        for path in self.legacy[:3]:self.assertIn('hreflang="en"',self.file(path).read_text())
        self.assertEqual(normalizer.run(self.root,False),0)
    def test_old_legacy_pair_rejected(self):
        self.build(self.legacy[:2]);self.assertRaises(ValueError,normalizer.run,self.root,True)
    def test_legacy_no_manifest(self):
        self.build(self.legacy);self.assertEqual(normalizer.run(self.root,True),3);self.assertEqual(normalizer.run(self.root,False),0)
    def test_missing_manifest(self):
        self.build(self.pm);self.assertRaises(ValueError,normalizer.run,self.root,True)
    def test_missing_pair(self):
        self.build(self.pm[:1],self.rows[:1]);self.assertRaises(ValueError,normalizer.run,self.root,True)
    def test_fixture_in_public_manifest(self):
        self.rows[0]['fixture']=True;self.build(self.pm,self.rows);self.assertRaises(ValueError,normalizer.run,self.root,True)
    def test_noindex_page(self):
        self.build(self.pm,self.rows);p=self.file(self.pm[0]);p.write_text(p.read_text().replace('</head>','<meta content="noindex,follow" name="ROBOTS"></head>'))
        self.assertRaises(ValueError,normalizer.run,self.root,True)
    def test_wrong_group(self):
        self.rows[1]['group']='story:another';self.build(self.pm,self.rows);self.assertRaises(ValueError,normalizer.run,self.root,True)
    def test_en_magazine_rejected(self):
        self.build(self.pm+['/en/pusulamix/'],self.rows);self.assertRaises(ValueError,normalizer.run,self.root,True)
    def test_wrong_canonical_rejected(self):
        self.build(self.pm,self.rows);p=self.file(self.pm[0]);p.write_text(p.read_text().replace(SITE+self.pm[0],SITE+'/wrong/'))
        self.assertRaises(ValueError,normalizer.run,self.root,True)
if __name__=='__main__':unittest.main(verbosity=2)
