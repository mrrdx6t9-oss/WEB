export const night=[
  {
    "id": "n17",
    "cat": "Reflections at midnight",
    "title": "Reflections at midnight",
    "by": "Night collection",
    "page": "https://images.unsplash.com/photo-1509773896068-7fd415d91e2e"
  },
  {
    "id": "n3",
    "cat": "Alpine twilight",
    "title": "Alpine twilight",
    "by": "Night collection",
    "page": "https://images.unsplash.com/photo-1519681393784-d120267933ba"
  },
  {
    "id": "n6",
    "cat": "Blue hour",
    "title": "Blue hour",
    "by": "Night collection",
    "page": "https://images.unsplash.com/photo-1511300636408-a63a89df3482"
  },
  {
    "id": "n18",
    "cat": "The night horizon",
    "title": "The night horizon",
    "by": "Night collection",
    "page": "https://images.unsplash.com/photo-1488866022504-f2584929ca5f"
  },
  {
    "id": "n5",
    "cat": "Violet dusk",
    "title": "Violet dusk",
    "by": "Night collection",
    "page": "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a"
  },
  {
    "id": "n24",
    "cat": "Above the ridge",
    "title": "Above the ridge",
    "by": "Night collection",
    "page": "https://images.unsplash.com/photo-1515705576963-95cad62945b6"
  },
  {
    "id": "n23",
    "cat": "Starlight",
    "title": "Starlight",
    "by": "Night collection",
    "page": "https://images.unsplash.com/photo-1464802686167-b939a6910659"
  },
  {
    "id": "n16",
    "cat": "The Milky Way",
    "title": "The Milky Way",
    "by": "Night collection",
    "page": "https://images.unsplash.com/photo-1502134249126-9f3755a50d78"
  },
  {
    "id": "n1",
    "cat": "Deep night",
    "title": "Deep night",
    "by": "Night collection",
    "page": "https://images.unsplash.com/photo-1475274047050-1d0c0975c63e"
  },
  {
    "id": "n12",
    "cat": "A field of stars",
    "title": "A field of stars",
    "by": "Night collection",
    "page": "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0"
  }
]
export const dayOrder=[57,56,60,54,55,58,59,61,62,63]
export let order=dayOrder
export const preview=id=>id===55?'assets/regions/valley.webp':id===54?'assets/regions/river.webp':'assets/field/'+id+'.webp'

export function initCover({$,$$}){
 const scene=$('#scenery'),strip=$('#strip')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let list,current=0,token=0,start
 function select(next){
   current=(next+order.length)%order.length
   const id=order[current],photo=list.find(p=>String(p.id)===String(id)),seq=++token
   $('#place').textContent=photo.cat
   $('#credit').textContent=photo.by+' · Unsplash ↗'
   $('#credit').href=photo.page
   $('#enlarge').dataset.index=current
   $('#photo-index').textContent=String(current+1).padStart(2,'0')+' / 10'
   $$('#strip button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)))
   let finished=false
   async function load(url,full){
     const img=new Image()
     img.alt=''
     img.src=url
     try{await img.decode()}catch{return}
     if(seq!==token||finished)return
     finished=full
     const prev=scene.lastElementChild
     if(prev.src===img.src){prev.dataset.id=id;return}
     const fade=prev.dataset.id!==String(id)&&!motion.matches
     img.dataset.id=id
     scene.replaceChildren(prev,img)
     if(fade)img.animate([{opacity:0},{opacity:1}],{duration:500}).onfinish=()=>prev.remove()
     else prev.remove()
   }
   load(preview(id),false)
   if(!navigator.connection?.saveData)load('assets/uhd/'+id+'.webp',true)
 }
 function populate(){
   strip.replaceChildren()
   order.forEach((id,i)=>{
     const b=document.createElement('button'),img=new Image()
     img.src=preview(id)
     img.alt=list.find(p=>String(p.id)===String(id)).title
     b.append(img)
     b.onclick=()=>select(i)
     strip.append(b)
   })
   select(current)
 }
 $('#back-photo').onclick=()=>select(current-1)
 $('#next-photo').onclick=()=>select(current+1)
 $('#cover').addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 $('#cover').addEventListener('touchend',e=>{
   if(!start||!list)return
   const dx=start.clientX-e.changedTouches[0].clientX,dy=start.clientY-e.changedTouches[0].clientY
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)select(current+Math.sign(dx))
   start=null
 },{passive:true})
 return {
  mode(day){
   order=day?dayOrder:night.map(p=>p.id)
   $('#landscape img').src=day?'assets/edition/horizon.webp':preview('n17')
   if(list)populate()
   window.dispatchEvent(new Event('relay:mode'))
  },
  language(lang,t){
   if(lang==='en')$('#question').innerHTML='What do<br>you <em>need?</em>'
   else $('#question').textContent=t('choose')
  },
  load(data){list=data.concat(night);populate()}
 }
}
