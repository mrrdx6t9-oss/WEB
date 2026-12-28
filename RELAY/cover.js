export const night=[
  {
    "id": "n17",
    "cat": "Village in the mist",
    "title": "Village in the mist",
    "by": "Marco Grosso",
    "page": "https://unsplash.com/photos/hillside-village-with-church-steeple-at-dusk-RsshBkp2L4k"
  },
  {
    "id": "n3",
    "cat": "Blue hour in the valley",
    "title": "Blue hour in the valley",
    "by": "Felix Rottmann",
    "page": "https://unsplash.com/photos/a-small-village-nestled-in-a-mountain-valley-at-dusk-BaFoAsawNcI"
  },
  {
    "id": "n5",
    "cat": "Harbour lights",
    "title": "Harbour lights",
    "by": "Nick Russill",
    "page": "https://unsplash.com/photos/coastal-village-lights-reflected-on-dark-water-at-night-bMM0t1-5YTY"
  },
  {
    "id": "n6",
    "cat": "Snowbound village",
    "title": "Snowbound village",
    "by": "Livia",
    "page": "https://unsplash.com/photos/snow-covered-village-lights-up-at-dusk-in-mountains-mjE1VxiGc-Y"
  },
  {
    "id": "n1",
    "cat": "Lights on the mountainside",
    "title": "Lights on the mountainside",
    "by": "Gabriel Francesco",
    "page": "https://unsplash.com/photos/mountain-silhouette-above-glowing-town-868tTp9ux8s"
  },
  {
    "id": "n12",
    "cat": "Quiet rooftops",
    "title": "Quiet rooftops",
    "by": "Achim Ruhnau",
    "page": "https://unsplash.com/photos/a-view-of-a-village-at-night-with-a-full-moon-in-the-sky-NPUVGPWhER0"
  },
  {
    "id": "n16",
    "cat": "Lanterns in the fog",
    "title": "Lanterns in the fog",
    "by": "Harry Le",
    "page": "https://unsplash.com/photos/town-lights-glowing-through-fog-at-night-SzOOfSx9IRE"
  },
  {
    "id": "n18",
    "cat": "At the foot of the mountain",
    "title": "At the foot of the mountain",
    "by": "Mark",
    "page": "https://unsplash.com/photos/snowy-village-nestled-in-mountains-at-twilight-with-glowing-lights-0gCf-D3JULA"
  },
  {
    "id": "n23",
    "cat": "Streets from above",
    "title": "Streets from above",
    "by": "Azim Khan Ronnie",
    "page": "https://unsplash.com/photos/illuminated-town-streets-at-night-YuvCnB9scbI"
  },
  {
    "id": "n24",
    "cat": "Village at twilight",
    "title": "Village at twilight",
    "by": "Sajjad Hyder",
    "page": "https://unsplash.com/photos/a-night-view-of-a-village-with-mountains-in-the-background-ZmZtahXqcjE"
  }
]
export const dayOrder=[57,56,60,54,55,58,59,61,62,63]
export let order=dayOrder
export const preview=id=>id===55?'assets/regions/valley.webp':'assets/field/'+id+'.webp'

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
