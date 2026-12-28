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
document.querySelector('#legacy').addEventListener('toggle',start,{once:true})

import {match,sites} from './planner.js'
const el=id=>document.getElementById(id)
const copy={
 en:['Clear','Practice only. Grok receives your messages and recent chat. Use fictional details only. Voice input may use your browser’s speech service.','Compare all three services for six people in Sylhet with step-free access.','Describe your group and what you need…','Search trusted sources','Dictate','Send','Thinking…','Grok is unavailable. Try again or use Services below.','Review practice plan','Read aloud','No verified sources returned. Try a different question.','Voice input unavailable. Type your message instead.','Listening…','Beds','Kits','Seats','No reservation or dispatch.','Prepare for floods using IFRC guidance.'],
 bn:['মুছুন','শুধু অনুশীলন। গ্রক আপনার বার্তা ও সাম্প্রতিক কথোপকথন পাবে। কাল্পনিক তথ্য দিন। কণ্ঠস্বর ব্রাউজারের পরিষেবায় যেতে পারে।','সিলেটে ছয়জনের জন্য তিনটি পরিষেবাই চাই। সিঁড়ি ছাড়া প্রবেশ দরকার।','আপনার দলের প্রয়োজন লিখুন…','বিশ্বস্ত উৎস খুঁজুন','বলুন','পাঠান','ভাবছি…','গ্রক এখন উপলব্ধ নয়। আবার চেষ্টা করুন বা পরিষেবা ব্যবহার করুন।','পরিকল্পনা দেখুন','শুনুন','যাচাইযোগ্য উৎস পাওয়া যায়নি।','কণ্ঠস্বর নেওয়া যায়নি। লিখে পাঠান।','শুনছি…','শয্যা','কিট','আসন','কোনও বুকিং বা সাহায্য পাঠানো হয়নি।','বন্যার প্রস্তুতি নিয়ে IFRC কী বলেছে?'],
 hi:['हटाएँ','केवल अभ्यास। ग्रोक को आपके संदेश और हाल की बातचीत मिलती है। काल्पनिक जानकारी दें। आवाज़ ब्राउज़र की सेवा को भेजी जा सकती है।','सिलहट में छह लोगों के लिए तीनों सेवाएँ चाहिए। बिना सीढ़ियों का प्रवेश ज़रूरी है।','अपने समूह की ज़रूरतें लिखें…','विश्वसनीय स्रोत खोजें','बोलें','भेजें','सोच रहा हूँ…','ग्रोक उपलब्ध नहीं है। दोबारा कोशिश करें या सेवाएँ चुनें।','योजना देखें','सुनें','सत्यापित स्रोत नहीं मिले।','आवाज़ उपलब्ध नहीं है। संदेश लिखें।','सुन रहा हूँ…','बिस्तर','किट','सीटें','कोई बुकिंग या सहायता नहीं भेजी गई।','बाढ़ की तैयारी पर IFRC का मार्गदर्शन क्या है?']
}
const input=el('message'),log=el('thread'),search=el('research'),notice=el('notice')
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
let history=[],pending,voice
const locale=()=>document.documentElement.lang
const words=()=>copy[locale()]||copy.en
const speechLang=()=>({en:'en-IN',bn:'bn-IN',hi:'hi-IN'})[locale()]
function translate(){
 const c=words()
 for(const [id,i] of [['clear-chat',0],['privacy',1],['sample',search.checked?18:2],['dictate',5],['send',6]])el(id).textContent=c[i]
 input.placeholder=c[3]
 input.setAttribute('aria-label',c[3])
 search.nextElementSibling.textContent=c[4]
}
new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
translate()
search.onchange=translate
el('sample').onclick=()=>{input.value=el('sample').textContent;input.focus()}
function append(parent,tag,text){
 const node=document.createElement(tag)
 node.textContent=text
 parent.append(node)
 return node
}
function show(question,{reply,plan,links}){
 append(log,'div',question).className='question'
 const answer=append(log,'article',reply)
 const c=words()
 if(plan){
  const result=match(plan)
  if(result.ok){
   append(answer,'strong',sites[plan.area].name+' · '+result.best.hub)
   for(const line of result.best.lines)append(answer,'div',c[14+['shelter','supplies','transport'].indexOf(line.key)]+'  '+line.covered+' / '+plan.people)
   append(answer,'small',c[17])
   append(answer,'button',c[9]).onclick=()=>window.dispatchEvent(new CustomEvent('relay:review',{detail:plan}))
  }
 }
 for(const link of links||[]){
  const url=new URL(link)
  if(url.protocol!=='https:')continue
  const a=append(answer,'a',url.hostname+' ↗')
  a.href=url.href;a.target='_blank';a.rel='noopener noreferrer'
 }
 if(window.speechSynthesis){
  const language=speechLang()
  append(answer,'button',c[10]).onclick=()=>{
   if(speechSynthesis.speaking){speechSynthesis.cancel();return}
   const msg=new SpeechSynthesisUtterance(reply)
   msg.lang=language
   speechSynthesis.speak(msg)
  }
 }
 log.scrollTop=log.scrollHeight
}
function busy(value){
 for(const node of [input,search,el('sample'),el('send'),el('dictate')])node.disabled=value
}
el('clear-chat').onclick=()=>{
 pending?.abort();pending=null;voice?.abort();window.speechSynthesis?.cancel()
 history=[];search.checked=false;translate();log.replaceChildren();input.value='';notice.textContent='';busy(false)
}
if(Speech){
 el('dictate').hidden=false
 el('dictate').onclick=()=>{
  if(voice){voice.stop();return}
  const rec=voice=new Speech()
  rec.lang=speechLang()
  rec.onresult=e=>{if(rec===voice)input.value=e.results[0][0].transcript.slice(0,900)}
  rec.onerror=()=>{if(rec===voice)notice.textContent=words()[12]}
  rec.onend=()=>{if(rec===voice){voice=null;if(notice.textContent===words()[13])notice.textContent=''}}
  try{rec.start();notice.textContent=words()[13]}catch{voice=null;notice.textContent=words()[12]}
 }
}
el('compose').onsubmit=async e=>{
 e.preventDefault()
 const question=input.value.trim()
 if(!question||pending)return
 voice?.abort();voice=null
 const controller=pending=new AbortController()
 const timer=setTimeout(()=>controller.abort(),40000)
 busy(true);notice.textContent=words()[7]
 const messages=[...history,{role:'user',content:question}]
 try{
  const response=await fetch('/api/grok',{method:'POST',headers:{'Content-Type':'application/json','X-Relay':'practice'},
   signal:controller.signal,body:JSON.stringify({messages,lang:locale(),research:search.checked})})
  const data=await response.json()
  if(controller!==pending)return
  if(!response.ok||!data.reply)throw Error(data.error)
  history=[...messages,{role:'assistant',content:data.reply}].slice(-6)
  show(question,data)
  input.value='';notice.textContent=''
 }catch(error){if(controller===pending)notice.textContent=words()[error.message==='uncited'?11:8]}
 finally{clearTimeout(timer);if(controller===pending){pending=null;busy(false)}}
}
