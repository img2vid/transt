"""Trans-T project and translation memory engine.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import json, re, difflib, xml.etree.ElementTree as ET
from pathlib import Path
from dataclasses import dataclass, asdict

@dataclass
class Segment:
    source: str
    target: str = ''

class Project:
    def __init__(self, source_language='en', target_language='bn', segments=None):
        self.source_language = source_language
        self.target_language = target_language
        self.segments = segments or []
    @classmethod
    def from_text(cls, text, source_language='en', target_language='bn'):
        parts = re.split(r'(?<=[.!?।！？])(?=\s)|(?=\n)|(?<=\n)', text)
        return cls(source_language, target_language, [Segment(x) for x in parts if x])
    def save(self, path):
        p = Path(path); temp = p.with_name(p.name+'.tmp')
        temp.write_text(json.dumps({'source_language':self.source_language,'target_language':self.target_language,'segments':[asdict(s) for s in self.segments]}, ensure_ascii=False, indent=2), encoding='utf-8')
        temp.replace(p)
    @classmethod
    def load(cls,path):
        data=json.loads(Path(path).read_text(encoding='utf-8'))
        return cls(data['source_language'],data['target_language'],[Segment(**s) for s in data['segments']])
    def output(self, fallback=False):
        def translated(s):
            if not s.source.strip(): return s.source
            if not s.target.strip(): return s.source if fallback else ''
            prefix=s.source[:len(s.source)-len(s.source.lstrip())]
            suffix=s.source[len(s.source.rstrip()):]
            return prefix+s.target.strip()+suffix
        return ''.join(translated(s) for s in self.segments)
    def incomplete(self):
        return sum(bool(s.source.strip()) and not s.target.strip() for s in self.segments)

class Memory:
    def __init__(self): self.entries={}
    def add(self,source,target):
        if source.strip() and target.strip(): self.entries[source.strip()]=target.strip()
    def matches(self,source,limit=5,threshold=.45):
        source=source.strip()
        results=[(difflib.SequenceMatcher(None,source,k,autojunk=False).ratio(),k,v) for k,v in self.entries.items()]
        return sorted((r for r in results if r[0]>=threshold),reverse=True)[:limit]
    def import_tmx(self,path,src,tgt):
        root=ET.parse(path).getroot(); count=0
        def local(e): return e.tag.rsplit('}',1)[-1]
        def lang(e): return e.attrib.get('{http://www.w3.org/XML/1998/namespace}lang',e.attrib.get('lang','')).lower()
        for tu in root.iter():
            if local(tu)!='tu': continue
            vals={}
            for tuv in tu:
                if local(tuv)!='tuv': continue
                seg=next((x for x in tuv if local(x)=='seg'),None)
                if seg is not None: vals[lang(tuv)]=''.join(seg.itertext())
            if src.lower() in vals and tgt.lower() in vals:
                self.add(vals[src.lower()],vals[tgt.lower()]); count+=1
        return count
    def export_tmx(self,path,src,tgt):
        root=ET.Element('tmx',version='1.4'); ET.SubElement(root,'header',{'creationtool':'Trans-T','creationtoolversion':'0.1','segtype':'sentence','o-tmf':'Trans-T','adminlang':'en','srclang':src,'datatype':'PlainText'}); body=ET.SubElement(root,'body')
        for source,target in self.entries.items():
            tu=ET.SubElement(body,'tu')
            for language,value in [(src,source),(tgt,target)]:
                tuv=ET.SubElement(tu,'tuv',{'{http://www.w3.org/XML/1998/namespace}lang':language}); ET.SubElement(tuv,'seg').text=value
        ET.ElementTree(root).write(path,encoding='utf-8',xml_declaration=True)
