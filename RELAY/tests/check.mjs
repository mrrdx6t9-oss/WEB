import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { match, sites, services } from '../planner.js'
import { registerActions } from '../site-actions.js'
import { registerActions as bridge } from '../bridge/bridge-actions.js'

let cases=0
for (const area of Object.keys(sites)) {
  for (const stepFree of [false,true]) {
    for (let people=1;people<=12;people++) {
      for(let mask=1;mask<8;mask++) {
        const needs=services.filter((_,i)=>mask&(1<<i))
        const result=match({area,people,needs,stepFree})
        assert(result.ok && result.simulation)
        const candidates=sites[area].hubs.filter(h=>!stepFree||h[4])
        assert.equal(candidates.length,result.other.length+1)
        const choices=[result.best,...result.other]
        for (const choice of choices){
          const hub=candidates.find(h=>h[0]===choice.hub)
          assert(hub)
          assert.equal(choice.lines.length,needs.length)
          for (const line of choice.lines) {
            assert(needs.includes(line.key))
            assert.equal(line.available,hub[1+services.indexOf(line.key)])
            assert.equal(line.covered,Math.min(people,line.available))
            assert.equal(line.covered+line.missing,people)
          }
          assert.equal(choice.complete,choice.shortfall===0)
          assert.equal(choice.shortfall,choice.lines.reduce((sum,l)=>sum+l.missing,0))
          assert(result.best.satisfied>choice.satisfied||result.best.shortfall<=choice.shortfall)
        }
        cases++
      }
    }
  }
}
for(const bad of [{people:0},{people:13},{people:1.2},{area:'toString'},{area:['delta']},{needs:['supplies','supplies']},{needs:[]},{needs:['other']},{stepFree:0},{name:'invalid'}]){
  assert.equal(match({area:'delta',people:2,needs:['shelter'],stepFree:false,...bad}).ok,false)
}
const actions=setup=>{
 const result=[]
 setup({register:a=>result.push(a)})
 return result
}
assert.deepEqual(actions(registerActions).map(a=>a.name),['read_hubs','compare_hubs','show_plan'])
assert.deepEqual(actions(bridge).map(a=>[a.name,a.effect]),[['read_hubs','read'],['compare_hubs','read']])
const root=new URL('../',import.meta.url)
const list=JSON.parse(readFileSync(new URL('photos.json',root)))
assert.equal(list.length,29)
assert.equal(new Set(list.map(p=>p.src)).size,list.length)
for(const p of list){
  assert(p.w>=3840&&p.h>=2160&&p.by&&p.license&&p.bytes>0)
  assert.equal(new URL(p.page).protocol,'https:')
  const preview=p.area?'regions/'+p.area:'field/'+p.id
  assert(statSync(new URL('assets/'+preview+'.webp',root)).size>0)
}
console.log('Passed',cases,'requests, invalid inputs, action registrations and',list.length,'photo records.')
for(const id of [54,55,56,57,58,59,60,61,62,63,...(await import("../cover.js")).night.map(p=>p.id)]){
  const bytes=readFileSync(new URL('assets/uhd/'+id+'.webp',root))
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
  assert.equal(bytes.toString('ascii',12,16),'VP8 ')
  assert.equal(bytes.readUInt16LE(26)&0x3fff,3840)
  assert.equal(bytes.readUInt16LE(28)&0x3fff,2160)
}
console.log('Twenty 4K photo crops present.')
const {order}=await import('../cover.js')
const {polygons}=await import('../collage.js')
assert.deepEqual([...order].sort((a,b)=>a-b),[54,55,56,57,58,59,60,61,62,63])
for(const [width,height] of [[290,148],[354,238],[824,530],[927,621],[1250,810],[3840,2160]]){
 const all=polygons(width,height),hex=all[3]
 const lengths=hex.map(([x,y],i)=>Math.hypot(x-hex[(i+1)%6][0],y-hex[(i+1)%6][1]))
 assert.equal(hex.length,6)
 assert(Math.max(...lengths)-Math.min(...lengths)<1e-6)
 let area=0
 for(const shape of all)shape.forEach(([x,y],n)=>{
  const [u,v]=shape[(n+1)%shape.length]
  area+=(x*v-u*y)/2
 })
 assert(Math.abs(width*height-area)<1e-5)
}
console.log('Verified regular centre hexagon, tile areas and landscape list.')
for(const key of [...Array(10).keys(),'night']){
 const bytes=readFileSync(new URL('assets/sky/'+key+'.webp',root))
 assert.equal(bytes.readUInt16LE(26)&0x3fff,3840)
 assert.equal(bytes.readUInt16LE(28)&0x3fff,2160)
}
for(const id of order)assert(list.some(p=>Number(p.id)===id))
console.log('Checked ten daylight frames, the night scene and gallery links.')
