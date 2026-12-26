// Synthetic inventories. Nothing here is a real location, booking or dispatch.
export const services = ['shelter', 'supplies', 'transport']
export const sites = {
  delta: {name:'Sundarbans', region:'West Bengal, India', hubs:[
    ['Mangrove Hall', 8, 6, 4, true], ['Island School', 10, 10, 8, false]]},
  river: {name:'Sylhet', region:'Bangladesh', hubs:[
    ['River School', 6, 5, 0, true], ['North Hall', 3, 8, 7, false]]},
  valley: {name:'Koshi', region:'Nepal', hubs:[
    ['Valley Centre', 4, 10, 8, true], ['Ridge Hall', 12, 8, 6, true]]}
}
export const inputSchema = {
  type:'object',additionalProperties:false,required:['area','people','needs','stepFree'],
  properties:{
    area:{type:'string',enum:Object.keys(sites),description:'delta for Sundarbans, river for Sylhet or valley for Koshi'},
    people:{type:'integer',minimum:1,maximum:12},
    needs:{type:'array',items:{type:'string',enum:services},minItems:1,maxItems:3},
    stepFree:{type:'boolean',description:'Use only step-free hubs when true'}
  }
}
export function match(input) {
  const {area,people,needs,stepFree}=input??{}
  if (typeof area!=='string' || !Object.hasOwn(sites,area) || !Number.isInteger(people) || people<1 || people>12 ||
    typeof stepFree!=='boolean' || !Array.isArray(needs) || !needs.length ||
    needs.some(n=>!services.includes(n)) || new Set(needs).size!==needs.length ||
    Object.keys(input).some(k=>!(Object.hasOwn(inputSchema.properties,k))))
    return {ok:false,reason:'Choose a demo area, 1–12 people, distinct services and a step-free preference.'}

  // Keep the group at one hub. Maximise complete needs, then minimise shortfall.
  const options=sites[area].hubs.filter(h=>!stepFree||h[4]).map(h=>{
    const lines=services.filter(key=>needs.includes(key)).map(key=>{
      const available=h[services.indexOf(key)+1]
      return {key,available,covered:Math.min(available,people),missing:Math.max(0,people-available)}
    })
    return {hub:h[0],stepFree:h[4],lines,complete:lines.every(l=>!l.missing),
      satisfied:lines.filter(l=>!l.missing).length,shortfall:lines.reduce((s,l)=>s+l.missing,0)}
  }).sort((a,b)=>b.satisfied-a.satisfied || a.shortfall-b.shortfall)
  return {ok:true,simulation:true,area,people,needs:[...needs],stepFree,best:options[0],other:options.slice(1)}
}
export function registerReads(actions,bridge=false){
  const scope=bridge?{availability:'bridge',callerOrigins:['*']}:{}
  actions.register({name:'read_hubs',description:'Read fictional regions and hub capacities. No real-time availability.',
    effect:'read',...scope,inputSchema:{type:'object',properties:{},additionalProperties:false},
    execute:()=>({simulation:true,columns:['hub','beds','kits','seats','stepFree'],sites:structuredClone(sites)})})
  actions.register({name:'compare_hubs',description:'Find one demo hub for the whole group. Return covered and missing beds, kits or seats and alternatives. No reservation.',
    effect:'read',...scope,inputSchema,execute:match})
}
