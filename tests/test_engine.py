import unittest, tempfile
from pathlib import Path
from engine import Project, Memory
class TestEngine(unittest.TestCase):
    def test_segmentation(self):
        text='Hello. World!\nবাংলা।\n\nEnd.'
        p=Project.from_text(text); self.assertEqual(''.join(s.source for s in p.segments),text); self.assertEqual(p.output(True),text)
    def test_project_roundtrip(self):
        with tempfile.TemporaryDirectory() as d:
            p=Project.from_text('Hello.'); p.segments[0].target='হ্যালো।'; path=Path(d)/'p.catproj'; p.save(path); q=Project.load(path); self.assertEqual(q.output(),'হ্যালো।'); self.assertEqual(q.incomplete(),0)
    def test_tmx_roundtrip(self):
        with tempfile.TemporaryDirectory() as d:
            m=Memory(); m.add('Hello & welcome','স্বাগতম'); path=Path(d)/'m.tmx'; m.export_tmx(path,'en','bn'); n=Memory(); self.assertEqual(n.import_tmx(path,'en','bn'),1); self.assertEqual(n.matches('Hello & welcome')[0],(1.0,'Hello & welcome','স্বাগতম'))
    def test_fuzzy(self):
        m=Memory(); m.add('The cat sat','বিড়াল বসেছিল'); self.assertGreater(m.matches('The cat sits')[0][0],.5)
    def test_export_spacing(self):
        p=Project.from_text("Hello. World!\nBye."); words=iter(["One.","Two!","Three."])
        for segment in p.segments:
            if segment.source.strip(): segment.target=next(words)
        self.assertEqual(p.output(),"One. Two!\nThree.")
    def test_incomplete(self):
        p=Project.from_text('One. Two.'); self.assertEqual(p.incomplete(),2); p.segments[0].target='এক।'; self.assertEqual(p.incomplete(),1)
