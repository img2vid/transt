const alert=console.error
const fs=require('fs'), assert=require('node:assert/strict')
let code=fs.readFileSync(__dirname+'/Trans-T.html','utf8').split('<script>')[1].split('</script>')[0]
let elements={},mock=()=>({classList:{add(){},remove(){}},value:'',selectedIndex:0,style:{setProperty(){}},insertAdjacentHTML(){},showModal(){},close(){},scrollIntoView(){}})
const document={getElementById:id=>elements[id]??=mock(),body:mock(),querySelectorAll:()=>[],querySelector:mock},window={addEventListener(){}},indexedDB={open:()=>({})}
eval(code.replace(/init\(\)\s*$/,'')+`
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
console.log('Reader checks passed')
})().catch(e=>{console.error(e);process.exitCode=1})`)
