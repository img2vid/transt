const alert=console.error,confirm=()=>true
const fs=require('fs'), assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/Trans-T.html','utf8')
assert(html.includes("connect-src 'none'"))
assert.doesNotMatch(html,/\bfetch\s*\(|XMLHttpRequest|speechSynthesis|https?:\/\/[^\s"'<>]*(?:wiktionary|kaikki)\.org/i)
let code=html.split('<script>')[1].split('</script>')[0]
let elements={},mock=()=>({classList:{add(){},remove(){}},value:'',selectedIndex:0,style:{setProperty(){}},insertAdjacentHTML(){},showModal(){},close(){},scrollIntoView(){}})
const document={getElementById:id=>elements[id]??=mock(),body:mock(),querySelectorAll:()=>[],querySelector:mock},window={addEventListener(){}},indexedDB={open:()=>({})}
eval(code.replace(/init\(\)\s*$/,'')+String.raw`
;(async()=>{
transaction=async()=>undefined
await init()
assert.equal(rows.length,5)
assert.equal(rows.flatMap(r=>r.words).filter(p=>!meaning(p.k)).length,0)
assert.equal(meaning(key('es','NIÑA')),'girl')
S.demo=false
add([doc('বাংলা','আমি বই পড়ি।','bn'),doc('French & <test>',"Bonjour monde. Bonjour, chat !",'fr')])
assert.equal(visible.length,8)
assert.equal(meaning(key('bn','বই')),'book')
pick=key('es','libro');side();$('meaning').value='volume';learn('saved')
assert.equal(meaning(pick),'volume')
$('filter').selectedIndex=4;draw();assert.equal(visible.length,1)
clearFilter();draw()
let blob=docx(visible),entries=await unzip(blob)
let xmlText=await entries.get('word/document.xml')()
assert(xmlText.includes('বই   —   book'))
assert(xmlText.includes('French &amp; &lt;test&gt;'))
if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(await blob.arrayBuffer()))
for(let func of [settings,packs,manage,stats,help,exportsUI,vocab,review,paste,openFiles,editLine])func()
const store=new Map()
transaction=async(type,mode,fn)=>{if(type==='dict'&&mode==='readwrite')fn({put:(v,k)=>store.set(k,v)})}
$('l').value='fr';$('t').value='en'
$('pack').files=[new File([require('node:zlib').gzipSync(JSON.stringify({lang_code:'fr',word:'lune',senses:[{glosses:['moon']}]}))],'fr.jsonl.gz')]
await $('pack').onchange()
assert.equal(store.get('fr|en|lune'),'moon')
$('pack').files=[new File(['livre'+String.fromCharCode(9)+'book'],'fr.tsv')]
await $('pack').onchange()
assert.equal(store.get('fr|en|livre'),'book')
// Literal keys preserve the exact text, even if a word, punctuation or the
// key separators themselves occur in it. Legacy word keys remain unchanged.
assert.equal(key('es','NIÑA'),'es|en|niña')
assert.equal(meaning(literalKey('es','NIÑA')),'girl')
assert.equal(term(literalKey('zh',' |=中文| ')).w,' |=中文| ')
assert.throws(()=>term('bad key'))
assert.deepEqual(localState({online:true,rate:1,words:{}}),{words:{}})
S.docs=[
  doc('Chinese','我喜欢学习中文。\n喜欢学习中文。','zh'),
  doc('Japanese','東京大学で日本語を勉強します。','ja'),
  doc('Other language','東京大学','zh'),
  doc('Latin','alphabet soup, alphabet soup.\nABCD | <文> 🙂 𠮷 か\u3099','en'),
  doc('Overlap','aaaa','en')
]
S.words={}
rebuild()
function define(l,w,m){
  let k=literalKey(l,w)
  openTerm(k,[],false)
  $('meaning').value=m
  learn('saved')
  assert.equal(meaning(k),m)
  return k
}
let zh=define('zh','欢学','cross boundary')
let ja=define('ja','京大','middle')
let long=define('ja','東京大学','University of Tokyo')
let single=define('ja','語','language')
let inner=define('en','pha','inside')
let cross=define('en','bet so','parts of two words')
let symbol=define('en',' | <文> ','symbols & brackets')
let emoji=define('en','🙂 𠮷','supplementary characters')
let combining=define('en','か\u3099','combining mark')
let repeated=define('en','aa','repeat')
let acrossLines=define('zh','文。\n喜欢','two adjacent rows')
assert.deepEqual(usesOf(zh).map(r=>r.n),[0,1])
assert.deepEqual(usesOf(ja).map(r=>r.n),[2])
assert.deepEqual(usesOf(acrossLines).map(r=>r.n),[0])
assert.equal(rows[3].hits.length,0)
assert.equal(rows[2].parts.find(p=>p.text==='京大').choices.map(h=>h.k).join(','),[long,ja].join(','))
assert(rows[2].words.some(p=>p.k===single))
assert.equal(rows[4].parts.filter(p=>p.text==='bet so').length,2)
assert(!rows[4].words.some(p=>['al','bet','up'].includes(p.w)))
assert.deepEqual(rows.map(r=>r.parts.map(p=>p.text??p.w).join('')),rows.map(r=>r.line.s))
let counts=new Map(frequencies())
assert.equal(counts.get(repeated),3)
assert.equal(counts.get(cross),2)
assert.equal(counts.get(acrossLines),1)
assert.equal(counts.get(emoji),1)
assert.equal(counts.get(combining),1)
assert(extra(rows[5],true).includes(' | &lt;文&gt; '))
assert(extra(rows[5],true).includes('symbols &amp; brackets'))
assert(!lineHTML(rows[5]).includes('<文>'))
let study=await unzip(docx(rows))
let sheet=await study.get('word/document.xml')()
assert(sheet.includes('欢学   —   cross boundary'))
assert(sheet.includes('京大   —   middle'))
assert(sheet.includes('bet so   —   parts of two words'))
let results={}
download=(name,data)=>results[name]=data
exportVocab();wordList(false);output(2);output(3)
assert(results['Vocabulary.tsv'].includes(' | <文> \tsymbols & brackets\ten\ten\tsaved'))
assert(results['Frequency.tsv'].includes('bet so\tparts of two words\ten\ten\t2'))
assert(results['Trans-T-reading.html'].includes('>京大</strong>middle'))
assert(results['Trans-T.txt'].includes('京大 — middle'))
$('filter').selectedIndex=4;draw()
assert.deepEqual(visible.map(r=>r.n),[0,1,2,4,5,6])
clearFilter()
let old=JSON.stringify({...S,online:true,rate:2})
S.target='bn';rebuild()
assert(!rows.some(r=>r.hits.length))
assert.equal(meaning(literalKey('ja','京大')),'')
assert.equal(usesOf(ja).length,0)
help()
await $('restore').onchange({target:{files:[new File([old],'old.json')]}})
assert(!('online' in S || 'rate' in S))
assert.equal(meaning(ja),'middle')
assert.equal(meaning(symbol),'symbols & brackets')
assert.equal(rows[2].hits.length,3)
pick=long;learn('')
assert(!S.words[long])
assert(rows[2].parts.some(p=>p.text==='京大'&&p.k===ja))
assert.equal(meaning(ja),'middle')
add([doc('New','東京大学','ja')])
assert.deepEqual(usesOf(ja).map(r=>r.n),[2,7])
console.log('Reader checks passed, including offline character selections and exports')
})().catch(e=>{console.error(e);process.exitCode=1})`)
