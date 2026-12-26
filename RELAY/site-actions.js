import {inputSchema,match,registerReads} from './planner.js'
export function registerActions(actions){
  registerReads(actions)
  actions.register({
    name:'show_plan',effect:'write',inputSchema,
    description:'Open a simulated comparison on this page for review. Never reserves or contacts anyone. The visitor alone can save the plan.',
    execute:input=>{
      const result=match(input)
      if(result.ok) window.dispatchEvent(new CustomEvent('relay:review',{detail:input}))
      return result
    }
  })
}
