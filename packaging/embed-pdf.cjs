// Rebuild the offline PDF.js payload using the pinned pdfjs-dist package.
// No build step, npm dependencies or network access are required to run Trans-T.
const fs=require('node:fs'),path=require('node:path'),{gzipSync}=require('node:zlib')
const dir=path.dirname(require.resolve('pdfjs-dist/package.json'))
const version=require('pdfjs-dist/package.json').version
if(version!=='5.6.205')throw Error('Install pdfjs-dist@5.6.205 to reproduce this bundle.')
const html=path.join(__dirname,'../Trans-T.html')
function data(id,file){
  const packed=gzipSync(fs.readFileSync(path.join(dir,'legacy','build',file)),{level:9}).toString('base64')
  return '<script type="application/octet-stream" id="'+id+'">\n'+packed.match(/.{1,200}/g).join('\n')+'\n</script>'
}
const start='<!-- BEGIN PACKED PDF.JS -->',end='<!-- END PACKED PDF.JS -->'
const block=[start,'<!-- Mozilla PDF.js '+version+' · Copyright 2024 Mozilla Foundation · unmodified legacy/build/pdf.min.mjs and legacy/build/pdf.worker.min.mjs · gzip + Base64',
  fs.readFileSync(path.join(dir,'LICENSE'),'utf8'),'Includes core-js 3.48.0',fs.readFileSync(path.join(__dirname,'core-js-LICENSE.txt'),'utf8'),'-->',data('pdfModule','pdf.min.mjs'),data('pdfWorker','pdf.worker.min.mjs'),end].join('\n')
const source=fs.readFileSync(html,'utf8'),i=source.indexOf(start),j=source.indexOf(end)
if(i<0||j<i)throw Error('Missing PDF.js bundle markers')
fs.writeFileSync(html,source.slice(0,i)+block+source.slice(j+end.length))
