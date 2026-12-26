// Build a protected review copy. Public deployments use the unmodified runtime.
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, resolve, sep } from 'node:path'

const root=fileURLToPath(new URL('../',import.meta.url))
if (!process.argv[2]) throw new Error('Specify a fresh directory outside RELAY.')
const dest=resolve(process.argv[2])
if ((dest+sep).startsWith(root)) throw new Error('Keep the preview outside the source directory.')
mkdirSync(dest)
for (const entry of readdirSync(root)) {
  if (['tests','scripts','package.json','design-qa.md','README.md','relay.hocon'].includes(entry)) continue
  cpSync(join(root,entry),join(dest,entry),{recursive:true})
}

// The standard public discovery client omits credentials. Vercel protects
// the preview JSON exactly like the page. Use the visitor's existing Vercel
// session on this origin only. This never grants access to a new visitor.
function previewFetch(file,needle,count){
  const path=join(dest,'runtime',file)
  const code=readFileSync(path,'utf8')
  if (code.split(needle).length!==count+1) throw new Error('Review the upstream fetch code in '+file)
  const replacement=needle.replace('credentials: "omit"', 'credentials: "same-origin"')
    .replace(' // public file: send no cookies','')
  writeFileSync(path,'// RELAY protected preview only. Same-origin session for discovery files.\n'+code.replaceAll(needle,replacement))
}
previewFetch('remote.js','fetch(url, { credentials: "omit" }); // public file: send no cookies',2)
previewFetch('engine.js','fetch(resolveUrl(base, "/links.json"), { cache: "no-store", credentials: "omit" })',1)
