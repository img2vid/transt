"""Trans-T standalone Tk desktop editor.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import sys
import tkinter as tk
from tkinter import ttk, filedialog, messagebox, simpledialog
from pathlib import Path
from engine import Project, Memory

class App:
    def __init__(self,root):
        self.root=root; self.project=Project(); self.memory=Memory(); self.path=None; self.index=None; self.hits=[]; self.dirty=False
        root.title('Trans-T'); root.geometry('1050x680'); root.minsize(720,480)
        bar=ttk.Frame(root,padding=8); bar.pack(fill='x')
        for title,fn in [('Import TXT',self.new),('Open project',self.open),('Save',self.save),('Export TXT',self.export),('Import TMX',self.import_tm),('Export TMX',self.export_tm)]:
            ttk.Button(bar,text=title,command=lambda f=fn:self.safe(f)).pack(side='left',padx=2)
        pane=ttk.Panedwindow(root,orient='horizontal'); pane.pack(fill='both',expand=True,padx=8,pady=4)
        left=ttk.Frame(pane); right=ttk.Frame(pane); pane.add(left,weight=1); pane.add(right,weight=3)
        self.rows=tk.Listbox(left,exportselection=False); scroll=ttk.Scrollbar(left,command=self.rows.yview); self.rows.configure(yscrollcommand=scroll.set); scroll.pack(side='right',fill='y'); self.rows.pack(fill='both',expand=True); self.rows.bind('<<ListboxSelect>>',self.select)
        ttk.Label(right,text='Source segment').pack(anchor='w'); self.source=tk.Text(right,height=6,wrap='word',state='disabled'); self.source.pack(fill='both',expand=True)
        ttk.Label(right,text='Translation (Ctrl+Enter to confirm)').pack(anchor='w',pady=(8,0)); self.target=tk.Text(right,height=7,wrap='word',undo=True); self.target.pack(fill='both',expand=True); self.target.bind('<<Modified>>',self.changed); self.target.bind('<Control-Return>',self.next_event)
        controls=ttk.Frame(right); controls.pack(fill='x',pady=6)
        for title,fn in [('Previous',lambda:self.move(-1)),('Confirm / Next',lambda:self.move(1)),('Copy source',self.copy_source),('Use selected match',self.apply_match)]: ttk.Button(controls,text=title,command=fn).pack(side='left',padx=2)
        ttk.Label(right,text='Translation memory matches').pack(anchor='w'); self.matches=tk.Listbox(right,height=5,exportselection=False); self.matches.pack(fill='x'); self.matches.bind('<Double-Button-1>',lambda e:self.apply_match())
        self.status=ttk.Label(root,padding=8); self.status.pack(fill='x'); self.refresh(); root.bind('<Control-s>',lambda e:self.safe(self.save)); root.protocol('WM_DELETE_WINDOW',self.close)
    def safe(self,f):
        try: return f()
        except Exception as e: messagebox.showerror('Operation failed',str(e))
    def changed(self,event=None):
        if self.target.edit_modified():
            if self.index is not None: self.dirty=True
            self.target.edit_modified(False)
    def commit(self):
        if self.index is None: return
        s=self.project.segments[self.index]; value=self.target.get('1.0','end-1c')
        if value!=s.target: s.target=value; self.dirty=True
        self.memory.add(s.source,s.target)
        self.rows.delete(self.index); self.rows.insert(self.index,self.row_text(self.index)); self.rows.selection_set(self.index)
        self.update_status()
    def row_text(self,i):
        s=self.project.segments[i]; return f'{i+1:04d} {"✓" if s.target or not s.source.strip() else "○"} {s.source.strip()[:65]}'
    def refresh(self):
        self.index=None; self.rows.delete(0,'end'); self.matches.delete(0,'end'); self.hits=[]
        for i in range(len(self.project.segments)): self.rows.insert('end',self.row_text(i))
        if self.project.segments: self.show(0)
        else: self.set_text('','')
        self.update_status()
    def set_text(self,source,target):
        self.source.configure(state='normal'); self.source.delete('1.0','end'); self.source.insert('1.0',source); self.source.configure(state='disabled'); self.target.delete('1.0','end'); self.target.insert('1.0',target); self.target.edit_reset(); self.target.edit_modified(False)
    def show(self,i):
        self.index=i; s=self.project.segments[i]; self.rows.selection_clear(0,'end'); self.rows.selection_set(i); self.rows.see(i); self.set_text(s.source,s.target); self.hits=self.memory.matches(s.source); self.matches.delete(0,'end')
        for score,source,target in self.hits: self.matches.insert('end',f'{score:.0%} | {source} → {target}')
        self.update_status()
    def select(self,e):
        sel=self.rows.curselection()
        if sel and sel[0]!=self.index: i=sel[0]; self.commit(); self.show(i)
    def move(self,step):
        if self.index is None:return
        self.commit(); i=max(0,min(len(self.project.segments)-1,self.index+step)); self.show(i); self.target.focus_set()
    def next_event(self,e): self.move(1); return 'break'
    def copy_source(self):
        if self.index is not None: self.target.delete('1.0','end'); self.target.insert('1.0',self.project.segments[self.index].source)
    def apply_match(self):
        sel=self.matches.curselection()
        if sel and self.index is not None:
            source=self.project.segments[self.index].source; prefix=source[:len(source)-len(source.lstrip())]; suffix=source[len(source.rstrip()):]; self.target.delete('1.0','end'); self.target.insert('1.0',prefix+self.hits[sel[0]][2]+suffix)
    def update_status(self):
        total=sum(bool(s.source.strip()) for s in self.project.segments); incomplete=self.project.incomplete(); self.status.configure(text=f'{self.project.source_language} → {self.project.target_language}   |   {total-incomplete}/{total} translated   |   {len(self.memory.entries)} memory entries')
    def confirm_discard(self):
        self.commit()
        if not self.dirty:return True
        choice=messagebox.askyesnocancel('Unsaved changes','Save changes before continuing?')
        return False if choice is None else bool(self.safe(self.save)) if choice else True
    def new(self):
        if not self.confirm_discard():return
        path=filedialog.askopenfilename(filetypes=[('UTF-8 text','*.txt'),('All files','*')])
        if not path:return
        src=simpledialog.askstring('Source language','Language code (e.g. en)',initialvalue='en')
        if not src or not src.strip():return
        tgt=simpledialog.askstring('Target language','Language code (e.g. bn)',initialvalue='bn')
        if not tgt or not tgt.strip():return
        self.project=Project.from_text(Path(path).read_text(encoding='utf-8-sig'),src.strip(),tgt.strip()); self.memory=Memory(); self.path=None; self.dirty=True; self.refresh()
    def open(self):
        if not self.confirm_discard():return
        path=filedialog.askopenfilename(filetypes=[('CAT project','*.catproj'),('All files','*')])
        if not path:return
        self.project=Project.load(path); self.path=path; self.memory=Memory()
        for s in self.project.segments:self.memory.add(s.source,s.target)
        self.dirty=False; self.refresh()
    def save(self):
        self.commit(); path=self.path or filedialog.asksaveasfilename(defaultextension='.catproj',filetypes=[('CAT project','*.catproj')])
        if not path:return False
        self.project.save(path); self.path=path; self.dirty=False; return True
    def export(self):
        self.commit(); fallback=False
        if self.project.incomplete():
            if not messagebox.askyesno('Incomplete translation','Export with source text for untranslated segments?'):return
            fallback=True
        path=filedialog.asksaveasfilename(defaultextension='.txt',filetypes=[('Text','*.txt')])
        if path:Path(path).write_text(self.project.output(fallback),encoding='utf-8')
    def import_tm(self):
        path=filedialog.askopenfilename(filetypes=[('TMX','*.tmx')])
        if path:
            self.commit(); n=self.memory.import_tmx(path,self.project.source_language,self.project.target_language)
            if self.index is not None:self.show(self.index)
            messagebox.showinfo('TMX',f'Imported {n} matching translation units.')
    def export_tm(self):
        self.commit(); path=filedialog.asksaveasfilename(defaultextension='.tmx',filetypes=[('TMX','*.tmx')])
        if path:self.memory.export_tmx(path,self.project.source_language,self.project.target_language)
    def close(self):
        if self.confirm_discard():self.root.destroy()

if __name__=='__main__':
    if '--self-test' in sys.argv:
        try:
            root=tk.Tk(); root.withdraw()
            app=App(root)
            app.project=Project.from_text('Hello. World!')
            app.refresh()
            app.target.insert('1.0','Bonjour.')
            app.move(1)
            assert app.project.segments[0].target == 'Bonjour.'
            assert app.memory.matches('Hello.')[0][0] == 1.0
            root.update_idletasks()
            root.destroy()
        except Exception:
            sys.exit(1)
        sys.exit(0)
    root=tk.Tk(); App(root); root.mainloop()
