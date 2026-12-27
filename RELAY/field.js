import {polygons} from './collage.js'
import {order,preview,night} from './cover.js'
export function initField({$,t}){
 const reel=$('#reel'),layer=$('#reel-photo'),status=$('#reel-status')

 const shapeReel=()=>{
   const w=layer.clientWidth,h=layer.clientHeight
   if(!w||!h)return
   // A virtual widescreen composition preserves the hexagon on narrow phones.
   const breadth=Math.max(w,h*1.24),left=(w-breadth)*.5
   const contours=polygons(breadth,h).map(shape=>{
     const x=shape.reduce((v,p)=>v+p[0],0)/shape.length
     const y=shape.reduce((v,p)=>v+p[1],0)/shape.length
     return 'M'+shape.map(([u,v])=>[(left+u+(x-u)*.012).toFixed(1),(v+(y-v)*.012).toFixed(1)].join(' ')).join('L')+'Z'
   })
   layer.style.setProperty('--reel-mask','path("'+contours.join(' ')+'")')
 }
 new ResizeObserver(shapeReel).observe(layer)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let index=0,task=0,records,swipe
 const pad=i=>String(i).padStart(2,'0')
 async function show(next,dir=1){
  const token=++task
  index=(next+order.length)%order.length
  const id=order[index]
  const p=records.find(x=>x.id===String(id))
  $('#reel-count').textContent=pad(index+1)+' / '+pad(order.length)
  $('#reel-place').textContent=p.cat
  $('#reel-title').textContent=p.title
  $('#reel-credit').textContent=p.by+' · Unsplash ↗'
  $('#reel-credit').href=p.page
  status.textContent='…'
  const full=new Image()
  full.src='assets/uhd/'+id+'.webp'
  full.alt=p.title
  const proxy=new Image()
  proxy.src=preview(id)
  proxy.alt=p.title
  layer.replaceChildren(proxy)
  if(!reduce.matches){
   layer.getAnimations().forEach(a=>a.cancel())
   layer.animate([{opacity:.4,transform:'scale(1.04) translateX('+(dir*1.5)+'%)'},{opacity:1,transform:'scale(1)'}],{duration:550,easing:'cubic-bezier(.21,.8,.18,1)'})
  }
  try{
    await full.decode()
    if(token!==task)return
    layer.replaceChildren(full)
    status.textContent=full.naturalWidth+' × '+full.naturalHeight
  }catch{if(token===task)status.textContent=t('preview')}
 }
 return list=>{
  records=list.concat(night)
  window.addEventListener("relay:reel",e=>{reel.showModal();show(e.detail)})
  $('#enlarge').onclick=()=>{reel.showModal();show(Number($('#enlarge').dataset.index)||0)}
  $('#open-reel').disabled=false
  $('#open-reel').onclick=()=>{reel.showModal();show(0)}
  $('#reel-close').onclick=()=>reel.close()
  $('#reel-prev').onclick=()=>show(index-1,-1)
  $('#reel-next').onclick=()=>show(index+1)
  $('#reel-mode').onclick=e=>{
    e.currentTarget.setAttribute('aria-pressed',String(reel.classList.toggle('panes')))
  }
  reel.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    const dir=e.key==='ArrowRight'?1:-1
    show(index+dir,dir)
  }
  reel.onclose=()=>{task++;layer.replaceChildren()}
  reel.ontouchstart=e=>{swipe=e.touches.length===1?e.touches[0].clientX:null}
  reel.ontouchend=e=>{
    if(swipe==null)return
    const dx=swipe-e.changedTouches[0].clientX
    if(Math.abs(dx)>54)show(index+Math.sign(dx),Math.sign(dx))
    swipe=null
  }
 }
}
