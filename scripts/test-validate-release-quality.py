import importlib
from pathlib import Path
import tempfile
import unittest

audit = importlib.import_module('validate-release-quality').audit

class ReleaseQualityTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        (self.root / 'sitemap-index.xml').write_text('<sitemapindex><sitemap><loc>https://almanyapusulasi.de/sitemap-tools.xml</loc></sitemap></sitemapindex>')
        (self.root / 'sitemap-tools.xml').write_text('<urlset><url><loc>https://almanyapusulasi.de/</loc></url></urlset>')
        self.html = '<html><head><meta property="og:locale" content="tr_TR"><meta property="og:image:alt" content="Example"><meta name="twitter:image:alt" content="Example"></head><body><main id="content"><a href="/#content">Home</a></main></body></html>'

    def run_html(self, html):
        (self.root / 'index.html').write_text(html)
        return audit(self.root)

    def test_valid(self):
        self.assertEqual(self.run_html(self.html), [])

    def test_missing_link(self):
        self.assertTrue(any('unresolved local target' in e for e in self.run_html(self.html.replace('/#content', '/missing/'))))

    def test_missing_fragment(self):
        self.assertTrue(any('unresolved static fragment' in e for e in self.run_html(self.html.replace('/#content', '/#missing'))))

    def test_wrong_locale(self):
        self.assertTrue(any('unexpected og:locale' in e for e in self.run_html(self.html.replace('tr_TR', 'de_DE'))))

    def test_alt_mismatch(self):
        self.assertTrue(any('social image alt' in e for e in self.run_html(self.html.replace('twitter:image:alt" content="Example', 'twitter:image:alt" content="Other'))))

    def test_missing_main(self):
        self.assertTrue(any('expected one main' in e for e in self.run_html(self.html.replace('main', 'div'))))

if __name__ == '__main__':
    unittest.main()
