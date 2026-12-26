const status=document.querySelector('#assistant-status')
async function start(){
  try{
    const {boot}=await import('./runtime/index.js')
    const base=new URL('./',import.meta.url)
    await boot('#agent-app',{originUrl:base.href,sandboxWorkerUrl:new URL('runtime/sandbox-worker.js',base).href})
    status.textContent='Try “Compare shelter and transport for four people in Sylhet with step-free access.”'
  }catch(error){
    status.textContent='The assistant could not load. You can still plan using Services.'
    console.error('Assistant startup failed',error)
  }
}
start()
