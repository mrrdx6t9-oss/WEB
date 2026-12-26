export const order=[57,55,60,56,58,59,61,62]
export const preview=id=>id===55?'assets/regions/valley.webp':'assets/field/'+id+'.webp'

export function initCover({$,$$,icon}){
 const scene=$('#scenery'),cover=$('#cover'),strip=$('#strip')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const conserve=navigator.connection?.saveData
 let list,current=0,token=0,timer,playing=!motion.matches&&!conserve,visible=true
 const controls=$('#cycle')
 const pause=()=>{
   clearTimeout(timer)
   controls.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')
   controls.innerHTML=icon(playing?'pause':'play')
   if(playing&&visible&&list&&!document.hidden&&!document.querySelector('dialog[open]')){
     timer=setTimeout(()=>select(current+1,false),10500)
   }
 }
 function reveal(img,photo){
   if(scene.lastElementChild?.src===img.src)return
   const previous=scene.lastElementChild
   scene.replaceChildren(previous,img)
   img.alt=''
   img.dataset.id=photo.id
   if(motion.matches){previous.remove();return}
   img.animate([{opacity:0},{opacity:1}],{duration:850,easing:'ease-out'}).onfinish=()=>previous.remove()
 }
 function select(next,manual=true){
   if(!list)return
   current=(next+order.length)%order.length
   const id=order[current],p=list.find(p=>Number(p.id)===id),seq=++token
   if(manual)playing=false
   $('#place').textContent=p.cat
   $('#credit').textContent=p.by+' · Unsplash ↗'
   $('#credit').href=p.page
   $('#enlarge').dataset.index=current
   $('#photo-index').textContent='0'+(current+1)+' / 08'
   $$('#strip button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)))
   let done=false
   const load=(url,full)=>{
     const img=new Image()
     img.decoding='async'
     img.src=url
     img.decode().then(()=>{
       if(seq!==token||done)return
       if(full)done=true
       reveal(img,p)
     }).catch(()=>{})
   }
   load(preview(id),false)
   if(!conserve||manual)load('assets/uhd/'+id+'.webp',true)
   pause()
 }
 controls.onclick=()=>{playing=!playing;pause()}
 $('#back-photo').onclick=()=>select(current-1)
 $('#next-photo').onclick=()=>select(current+1)
 $('#view-cuts').onclick=()=>{
   if(location.hash!=='#cutouts')history.pushState(null,'','#cutouts')
   $('#cutouts').scrollIntoView({behavior:motion.matches?'instant':'smooth'})
 }
 let start
 scene.parentElement.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 scene.parentElement.addEventListener('touchend',e=>{
   if(!start)return
   const dx=start.clientX-e.changedTouches[0].clientX,dy=start.clientY-e.changedTouches[0].clientY
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)select(current+Math.sign(dx))
   start=null
 },{passive:true})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;pause()},{threshold:.55}).observe(cover)
 new MutationObserver(pause).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
 motion.addEventListener('change',()=>{if(motion.matches){playing=false;pause()}})
 document.addEventListener('visibilitychange',pause)
 return {
  language(lang,t){
   if(lang==='en')$('#question').innerHTML='What do<br>you <em>need?</em>'
   else $('#question').textContent=t('choose')
  },
  load(data){
   list=data
   order.forEach((id,i)=>{
     const b=document.createElement('button'),img=new Image()
     img.src=preview(id)
     img.alt=list.find(p=>Number(p.id)===id).cat
     b.append(img)
     b.onclick=()=>select(i)
     strip.append(b)
   })
   select(0,false)
  }
 }
}
