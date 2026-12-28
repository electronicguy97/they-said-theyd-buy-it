// Write the whole game into one file next to index.html: node build.mjs
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
const here=name=>fileURLToPath(new URL(name,import.meta.url))
const read=name=>readFileSync(here(name),'utf8')
export const name='they-said-theyd-buy-it.html'

export function build() {
  const html=read('index.html')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>`<style>\n${read(file)}</style>`)
    .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
      const code=read(file)
      if(/<\/script|<!--/i.test(code)) throw new Error(file+' would end its script tag early')
      return `<script>\n${code}</script>`
    })
  if(/<link(?! rel="icon" href="data:)|<script src/.test(html)) throw new Error('Something was left outside the file')
  writeFileSync(here(name),html)
  return html
}
if(import.meta.url===pathToFileURL(process.argv[1]).href) console.log(name,Math.round(Buffer.byteLength(build())/1024)+' KB')
