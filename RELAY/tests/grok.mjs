import assert from 'node:assert/strict'
import handler from '../api/grok.js'
import {match} from '../planner.js'
process.env.VERCEL_ENV='preview'
delete process.env.XAI_API_KEY
const headers={'content-type':'application/json','x-relay':'practice',origin:'https://test.invalid',host:'test.invalid'}
const question={lang:'en',research:false,messages:[{role:'user',content:'Practice in Sylhet'}]}
async function run(body=question,h=headers){
 const res={setHeader(){},status(code){this.code=code;return this},json(data){this.data=data}}
 await handler({method:'POST',body,headers:h},res)
 return res
}
assert.equal((await run()).code,503)
process.env.XAI_API_KEY='mock-only'
assert.equal((await run(question,{...headers,origin:'https://other.invalid'})).code,403)
assert.equal((await run({...question,messages:[{role:'system',content:'test'}]})).code,400)
let answer={reply:'Practice',area:'river',people:6,needs:['shelter','supplies','transport'],access:'required'}
let citations=[]
global.fetch=async(url,opts)=>{
 const b=JSON.parse(opts.body)
 assert.equal(b.store,false)
 assert(!opts.body.includes('mock-only'))
 return Response.json({citations,output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(answer)}]}]})
}
let res=await run()
assert.equal(res.code,200)
assert.deepEqual(match(res.data.plan).best.lines.map(l=>l.missing),[0,1,6])
answer.people=13
assert.equal((await run()).data.plan,null)
citations=['https://ifrc.org.example.org/','javascript:alert(1)']
assert.equal((await run({...question,research:true})).data.error,'uncited')
citations.push('https://www.ifrc.org/')
assert.deepEqual((await run({...question,research:true})).data.links,['https://www.ifrc.org/'])
global.fetch=async()=>new Response('mock-only',{status:401})
assert.deepEqual((await run()).data,{error:'credentials'})
process.env.VERCEL_ENV='production'
assert.equal((await run()).code,404)
console.log('Grok request, source, simulation and fallback checks passed with mocked responses.')
