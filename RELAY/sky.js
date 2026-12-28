// Each stop is an artistic time of day, independent of the visitor's location.
const names={
 en:['Dawn','Sunrise','Morning','Late morning','Noon','Afternoon','Late afternoon','Golden hour','Sunset','Dusk','Night'],
 bn:['ভোর','সূর্যোদয়','সকাল','বেলা','দুপুর','বিকেল','শেষ বিকেল','সোনালি আলো','সূর্যাস্ত','সন্ধ্যা','রাত'],
 hi:['भोर','सूर्योदय','सुबह','पूर्वाह्न','दोपहर','अपराह्न','शाम','सुनहरी धूप','सूर्यास्त','संध्या','रात']
}
export function initSky(){
 const view=document.querySelector('#landscape'),range=document.querySelector('#hours'),out=document.querySelector('#sky-time')
 let day=true,lang='en',ticket=0,active='3',stops=[6,3],drag=null
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Keep the whole lunar path over the open valley, including the widest crop.
 const arc=()=>day ? {start:.09,span:.69} : {start:.12,span:.52}
 function paint(){
  const i=stops[+day],u=i/9,key=day?String(i):'night'
  const {start,span}=arc()
  const x=100*(start+span*u)
  const y=day?40-30*Math.sin(Math.PI*u):29-16*Math.sin(Math.PI*u)
  view.style.setProperty('--cx',x+'%')
  view.style.setProperty('--cy',y+'%')
  view.style.setProperty('--warm',Math.abs(u-.5)*1.8)
  range.value=i
  const name=names[lang][day?i:10]
  out.textContent=name
  range.setAttribute('aria-valuetext',day?name:name+' '+(i+1)+'/10')
  const label=document.querySelector('#sky-theme span').textContent
  range.setAttribute('aria-label',name+' · '+label)
  view.setAttribute('aria-label',name+' · '+document.querySelector('#sky-hint').textContent)
  view.classList.toggle("changing-sky",(active==="night")===day)
  const seq=++ticket
  if(active===key)return
  const next=new Image()
  next.alt=''
  next.src='assets/sky/'+key+'.webp'
  next.decode().then(()=>{
   if(seq!==ticket)return
   active=key
   view.classList.remove("changing-sky")
   const last=view.querySelector('img:last-of-type')
   for(const old of view.querySelectorAll('img'))if(old!==last)old.remove()
   last.after(next)
   if(reduced.matches)last.remove()
   else next.animate([{opacity:0},{opacity:1}],{duration:430,easing:'ease-out'}).onfinish=()=>last.remove()
  }).catch(()=>{if(seq===ticket)out.textContent=name+' · ↻'})
 }
 function move(i){stops[+day]=Math.max(0,Math.min(9,i));paint()}
 function place(e){
  const box=view.getBoundingClientRect()
  const {start,span}=arc()
  const i=Math.round(((e.clientX-box.left)/box.width-start)*9/span)
  if(i!==stops[+day])move(i)
 }
 view.onpointerdown=e=>{if(e.button===0){drag=e.pointerId;view.setPointerCapture(drag);place(e)}}
 view.onpointermove=e=>{if(e.pointerId===drag)place(e)}
 view.onlostpointercapture=()=>{drag=null}
 view.onclick=e=>{if(!e.detail)move((stops[+day]+1)%10)}
 view.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(stops[+day]+(e.key==='ArrowLeft'?-1:1))}
 }
 range.oninput=()=>move(+range.value)
 return (mode,language)=>{
  if(day!==mode){
   const orb=view.querySelector('#celestial')
   orb.style.transition='none'
   day=mode
   lang=language
   paint()
   requestAnimationFrame(()=>requestAnimationFrame(()=>orb.style.removeProperty('transition')))
  }else{lang=language;paint()}
 }
}
