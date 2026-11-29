import importlib.util
from pathlib import Path
import unittest
spec=importlib.util.spec_from_file_location('hreflang',Path(__file__).with_name('normalize-hreflang.py'))
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
U='https://almanyapusulasi.de/example/'
S={'tr':U,'en':'https://almanyapusulasi.de/en/example/','de':'https://almanyapusulasi.de/de/example/','x-default':U}
class Test(unittest.TestCase):
 def test_link_insert_and_idempotent(self):
  h=f'<link rel="canonical" href="{U}"><link rel="alternate" type="application/rss+xml" href="/rss.xml"><title>Example</title>'
  result=mod.normalize(h,S,U)
  self.assertIn(h,result)
  self.assertEqual(result,mod.normalize(result,S,U))
  self.assertEqual(result.count('hreflang='),4)
 def test_stale_duplicate_replaced(self):
  h=f'<link rel="canonical" href="{U}"><link rel="alternate" hreflang="en" href="https://example.com/"><link hreflang="en" rel="alternate" href="{S["en"]}">'
  result=mod.normalize(h,S,U)
  self.assertNotIn('https://example.com/',result)
  self.assertEqual(result.count('hreflang='),4)
 def test_canonical_guard(self):
  with self.assertRaises(ValueError): mod.normalize('<title>Example</title>',S,U)
 def test_single_unchanged(self):
  h=f'<link rel="canonical" href="{U}">'
  self.assertEqual(h,mod.normalize(h,{},U))
if __name__=='__main__':unittest.main()
