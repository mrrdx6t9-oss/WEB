// Polygon vertices follow the paper sections of the drawing on a 1000 × 560 canvas.
const shapes=[
 [[0,0],[304,0],[384,130],[181,560],[0,560]],
 [[304,0],[850,0],[766,169],[408,169]],
 [[850,0],[1000,0],[1000,289],[705,289]],
 [[408,169],[550,169],[624,289],[559,422],[420,422],[324,257]],
 [[550,169],[766,169],[705,289],[624,289]],
 [[624,289],[1000,289],[1000,422],[559,422]],
 [[324,257],[420,422],[500,560],[181,560]],
 [[420,422],[649,422],[580,560],[500,560]],
 [[649,422],[1000,422],[1000,560],[580,560]]
]
const frames=[
 ['portrait',57,'school','brand','press','hands',60,62,'river'],
 ['hall',59],
 ['hands',61,'kits','brand',58,null,'portrait'],
 ['river',56,'portrait','brand',63,60,'press',57]
]
const langAction=(t,service)=>t(service==='shelter'?'findShelter':service==='supplies'?'findSupplies':'findTransport')
const actions=['shelter','supplies','transport']
function geometry(el,points){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top
  // Offset the shared edges equally, retaining square outer page edges.
  const edges=points.map(([x,y],i)=>{
    const [xx,yy]=points[(i+1)%points.length]
    const dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy)
    const gap=(x===xx&&(x===0||x===1000))||(y===yy&&(y===0||y===560))?0:5.5
    return [-dy/l,dx/l,(y*dx-x*dy)/l+gap]
  })
  const coords=edges.map(([a,b,c],i)=>{
    const [d,e,f]=edges[(i+edges.length-1)%edges.length],det=a*e-b*d
    const x=(c*e-b*f)/det,y=(a*f-c*d)/det
    return (x-left)/w*100+'% '+(y-top)/h*100+'%'
  })
  Object.assign(el.style,{left:left/10+'%',top:top/5.6+'%',width:w/10+'%',height:h/5.6+'%',clipPath:'polygon('+coords.join(',')+')'})
}
const source=value=>typeof value==='number'?'assets/field/'+value+'.webp':
  (['river','camp','kits'].includes(value)?'assets/':'assets/edition/')+value+'.webp'
export function initCollage({$, $$, t, icon, form, getArea}){
 const root=$('#mosaic'),story=$('.story'),sticky=$('.sticky')
 const cuts=shapes.map((points,i)=>{
  const el=document.createElement('div')
  el.className='cut cut-'+i
  geometry(el,points)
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
  if(location.hash&&location.hash!=='#home')history.replaceState(null,'','#home')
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
