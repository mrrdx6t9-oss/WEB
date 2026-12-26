// The full-size local files are requested only when the visitor opens the photo view.
export function initField({$,t}){
 const reel=$('#reel'),layer=$('#reel-photo'),status=$('#reel-status')
 const order=[57,59,60,56,58,63,61,62]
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
  proxy.src='assets/field/'+id+'.webp'
  proxy.alt=p.title
  layer.replaceChildren(proxy)
  if(!reduce.matches){
   const clip=dir>0?'polygon(0 0,15% 0,0 100%,0 100%)':'polygon(100% 0,100% 0,100% 100%,85% 100%)'
   layer.getAnimations().forEach(a=>a.cancel())
   layer.animate([{clipPath:clip,transform:'scale(1.055)'},{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)',transform:'scale(1)'}],{duration:550,easing:'cubic-bezier(.21,.8,.18,1)'})
  }
  try{
    await full.decode()
    if(token!==task)return
    layer.replaceChildren(full)
    status.textContent=full.naturalWidth+' × '+full.naturalHeight
  }catch{if(token===task)status.textContent=t('preview')}
 }
 return list=>{
  records=list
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
