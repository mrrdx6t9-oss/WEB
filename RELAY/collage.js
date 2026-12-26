import {preview} from './cover.js'
// Solve the joints in display pixels so that every side of the centre hexagon
// stays equal even when the viewport changes aspect ratio.
export function polygons(w,h){
 const cx=w*.48,cy=h*.55,r=Math.min(w*.13,h*.231)
 const dy=r*Math.sqrt(3)/2,top=cy-dy,bot=cy+dy
 const a=[cx-r/2,top],b=[cx+r/2,top],c=[cx+r,cy]
 const d=[cx+r/2,bot],e=[cx-r/2,bot],f=[cx-r,cy]
 const upper=[.302*w,0],lower=[Math.max(.09*w,f[0]-(h-cy)/Math.sqrt(3)),h]
 const end=[.867*w,0],mid=[.704*w,cy],join=[end[0]+(mid[0]-end[0])*top/cy,top]
 const foot=[.462*w,h],corner=[.661*w,bot],right=[.587*w,h]
 return [
  [[0,0],upper,a,lower,[0,h]],
  [upper,end,join,a],
  [end,[w,0],[w,cy],mid],
  [a,b,c,d,e,f],
  [b,join,mid,c],
  [c,[w,cy],[w,bot],d],
  [f,e,foot,lower],
  [e,corner,right,foot],
  [corner,[w,bot],[w,h],right]
 ]
}
const frames=[
 [58,56,55,57,'brand',61,60,62,59],
 [59,55],
 [62,61,58,60,56,null,57],
 [57,56,55,58,59,60,61,62]
]
const langAction=(t,service)=>t(service==='shelter'?'findShelter':service==='supplies'?'findSupplies':'findTransport')
const actions=['shelter','supplies','transport']
function geometry(el,points,W,H){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top
  // Offset the shared edges equally, retaining square outer page edges.
  const edges=points.map(([x,y],i)=>{
    const [xx,yy]=points[(i+1)%points.length]
    const dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy)
    const gap=(x===xx&&(x===0||x===W))||(y===yy&&(y===0||y===H))?0:Math.min(6,W*.005)
    return [-dy/l,dx/l,(y*dx-x*dy)/l+gap]
  })
  const coords=edges.map(([a,b,c],i)=>{
    const [d,e,f]=edges[(i+edges.length-1)%edges.length],det=a*e-b*d
    const x=(c*e-b*f)/det,y=(a*f-c*d)/det
    return (x-left)/w*100+'% '+(y-top)/h*100+'%'
  })
  Object.assign(el.style,{left:left/W*100+'%',top:top/H*100+'%',width:w/W*100+'%',height:h/H*100+'%',clipPath:'polygon('+coords.join(',')+')'})
}
const source=preview
export function initCollage({$, $$, t, icon, form, getArea}){
 const root=$('#mosaic'),story=$('.story'),sticky=$('.sticky')
 const cuts=Array.from({length:9},(_,i)=>{
  const el=document.createElement('div')
  el.className='cut cut-'+i

  $('.cuts').append(el)
  return el
 })
 let step=-1,distance=0,queued=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function jump(i){
  if(i>=4){
    const target=['#sky','#journal','#assistant'][i-4]
    if(location.hash!==target)history.pushState(null,'',target)
    document.querySelector(target).scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
    return
  }
  if(i<0){jump(3);return}
  if(location.hash&&location.hash!=='#cutouts')history.replaceState(null,'','#cutouts')
  window.scrollTo({top:story.offsetTop-$('header').offsetHeight+distance*i/3,behavior:reduced.matches?'instant':'smooth'})
 }
 for(let i=0;i<7;i++){
   const b=document.createElement('button')
   b.setAttribute('aria-label','Scene '+(i+1))
   b.onclick=()=>jump(i)
   $('#ticks').append(b)
 }
 function display(){
   const service=actions[step-1]
   const inset=$('.inset')
   inset.hidden=step===0
   if(service){
     inset.querySelector('span').textContent='0'+(step+1)+' / '+t(service)
     inset.querySelector('h2').textContent=t('scene'+step)
     $('#inset-action span').textContent=langAction(t,service)
     $('#inset-action').onclick=()=>form({area:getArea(),people:4,needs:[service],stepFree:false})
   }
 }
 function change(n){
   if(step===n)return
   const prev=step
   step=n
   root.dataset.step=n
   cuts.forEach((el,i)=>{
     el.getAnimations().forEach(a=>a.cancel())
     const entry=frames[n][i]
     if(!entry){
       if(!el.hidden&&prev!==-1&&!reduced.matches){
         el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(12px) scale(.96)'}],{duration:240,easing:'ease-in'}).onfinish=()=>{if(!frames[step][i])el.hidden=true}
       }else el.hidden=true
       return
     }
     el.hidden=false
     const paper=document.createElement('div')
     const isPhoto=typeof entry==='number'
     paper.className='paper piece-'+entry
     if(entry==='brand'){
       paper.innerHTML='<img src="mark.svg" alt="">'
     }else{
       const img=new Image()
       img.alt=''
       img.src=source(entry)
       if(isPhoto){
         // A 4K variant is useful on large displays. Keep small displays on the 900px crop.
         if(matchMedia('(min-width: 1700px), (min-width: 1000px) and (min-resolution: 2dppx)').matches && !navigator.connection?.saveData){
           img.srcset=source(entry)+' 900w, assets/uhd/'+entry+'.webp 3840w'
           img.sizes=Math.ceil((i===1?0.37:0.24)*innerWidth)+'px'
           img.onerror=()=>{img.onerror=null;img.removeAttribute('srcset')}
         }
         const button=document.createElement('button')
         button.dataset.photo=entry-1
         button.setAttribute('aria-label',t('photo')+' '+entry)
         button.append(img)
         paper.append(button)
       }else paper.append(img)
     }
     const old=el.firstElementChild
     if(old)old.remove()
     el.append(paper)
     if(!reduced.matches&&entry!==frames[prev]?.[i]){
       const right=(i%2===0)===(n>prev)
       const wipe=right?'polygon(0 0,0 0,0 100%,0 100%)':'polygon(100% 0,100% 0,100% 100%,100% 100%)'
       const middle=right?'polygon(0 0,85% 0,56% 100%,0 100%)':'polygon(38% 0,100% 0,100% 100%,15% 100%)'
       paper.animate([{clipPath:wipe,opacity:.5},{clipPath:middle,opacity:1,offset:.52},{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}],{duration:590,delay:i*22,fill:'backwards',easing:'cubic-bezier(.19,.65,.25,1)'})
       paper.querySelector('img').animate([{transform:'scale(1.09)'},{transform:'none'}],{duration:780,easing:'ease-out'})
     }
   })
   $('#counter').textContent='0'+(n+1)
   $$('#ticks button').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)))
   $$('.service').forEach((b,i)=>b.classList.toggle('highlight',i===step-1))
   display()
 }
 function update(){
   queued=false
   if(story.closest('[hidden]'))return
   const offset=$('header').offsetHeight-story.getBoundingClientRect().top
   change(Math.min(3,Math.max(0,Math.round(offset/Math.max(1,distance)*3))))
 }
 function resize(){
   if(story.closest('[hidden]'))return
   distance=Math.round(Math.max(410,window.innerHeight*.75)*3)
   story.style.height=sticky.offsetHeight+distance+'px'
   update()
 }
 const layout=()=>{
  const w=root.clientWidth,h=root.clientHeight
  if(!w||!h)return
  polygons(w,h).forEach((shape,i)=>geometry(cuts[i],shape,w,h))
 }
 new ResizeObserver(layout).observe(root)
 layout()
 new ResizeObserver(resize).observe(sticky)
 addEventListener('resize',resize)
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true})
 $('#prev').onclick=()=>jump(step-1)
 $('#next').onclick=$('#scroll-story').onclick=()=>jump(step+1)
 const cross=$('#cross')
 root.onpointermove=e=>{
  if(e.pointerType!=='mouse'||e.target.closest('button')){cross.hidden=true;return}
  const b=root.getBoundingClientRect()
  cross.hidden=false
  cross.style.left=e.clientX-b.left+'px'
  cross.style.top=e.clientY-b.top+'px'
 }
 root.onpointerleave=()=>cross.hidden=true
 resize()
 return {refresh:display}
}
