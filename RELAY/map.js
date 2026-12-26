import {sites,match} from './planner.js'
const geo={
 delta:[74.18654,42.12304,22,88.9],
 river:[74.80942,40.18544,24.9,91.8],
 valley:[73.39769,38.91510,26.8,87]
}
export function initMap({$, $$, t, icon, review}){
 let area='delta',hub=0,zoomed=false,request=0
 const chosen=new Set(),viewport=$('.map-viewport')
 function zoom(value){
   zoomed=value
   const [x,y,lat,lng]=geo[area]
   viewport.style.setProperty('--x',x+'%')
   viewport.style.setProperty('--y',y+'%')
   viewport.style.setProperty('--dy',((y-50)*.485)+'cqw')
   viewport.classList.toggle('close',value)
   $('#map-label').textContent=(value?'09 / '+sites[area].name:'08 / '+t('worldMap'))
   $('#coords').textContent=lat.toFixed(2)+'° N  '+lng.toFixed(2)+'° E'
   $('#map-pin span').textContent=sites[area].name
   $('#zoom').innerHTML=icon(value?'minus':'plus')
   $('#zoom').setAttribute('aria-pressed',String(value))
 }
 $('#zoom').onclick=()=>zoom(!zoomed)
 $('#map-pin').onclick=()=>{if(!zoomed)zoom(true);else location.hash='#buildings'}
 const compass=$('#compass')
 viewport.onpointermove=e=>{
   if(e.pointerType!=='mouse'||e.target.closest('button')){compass.hidden=true;return}
   const b=viewport.getBoundingClientRect()
   compass.hidden=false
   compass.style.left=e.clientX-b.left+'px'
   compass.style.top=e.clientY-b.top+'px'
   compass.style.rotate=Math.atan2(b.top+b.height/2-e.clientY,b.left+b.width/2-e.clientX)*180/Math.PI+45+'deg'
 }
 viewport.onpointerleave=()=>compass.hidden=true
 function updateBeds(){
   const list=[...chosen].sort((a,b)=>a-b)
   $('#selection').textContent=t('selected')+' · '+list.length+(list.length?'  /  '+list.map(n=>'B'+String(n).padStart(2,'0')).join(', '):'')
   $('#use-beds').disabled=$('#reset-beds').disabled=!list.length
   $$('#beds button').forEach((b,i)=>{if(!b.disabled)b.setAttribute('aria-pressed',String(chosen.has(i+1)))})
 }
 function displayBeds(){
   const [name,count]=sites[area].hubs[hub]
   $('#shelter-name').textContent=name
   $('#total').textContent=count+' / 12 '+t('available')
   $('#beds').replaceChildren()
   for(let n=1;n<=12;n++){
     const b=document.createElement('button')
     b.disabled=((n*5+hub*2)%12)>=count
     b.innerHTML=icon('bed')+' B'+String(n).padStart(2,'0')
     b.title=t(b.disabled?'occupied':'available')
     b.onclick=()=>{if(chosen.has(n))chosen.delete(n);else chosen.add(n);updateBeds()}
     $('#beds').append(b)
   }
   updateBeds()
 }
 $('#reset-beds').onclick=()=>{chosen.clear();updateBeds()}
 $('#use-beds').onclick=()=>{
   if(!chosen.size)return
   const input={area,people:chosen.size,needs:['shelter'],stepFree:false}
   const results=match(input)
   const index=[results.best,...results.other].findIndex(v=>v.hub===sites[area].hubs[hub][0])
   const beds=[...chosen].sort((a,b)=>a-b).map(n=>'B'+String(n).padStart(2,'0')).join(', ')
   review(input,index,false,beds)
 }
 function refresh(){
   $('#where').textContent=sites[area].name
   $$('.pick-area').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===area)))
   $('#hub-cards').replaceChildren()
   sites[area].hubs.forEach(([name,beds,kits,seats,stepFree],i)=>{
     const b=document.createElement('button')
     b.className='building'
     b.innerHTML='<img loading="lazy" src="assets/edition/'+(name.includes('School')||name.includes('Centre')?'school':'hall')+'.webp" alt=""><div class="row"><h3>'+name+'</h3>'+icon('diagonal')+'</div><small>'+t(stepFree?'accessible':'stairs')+'</small><div class="capacity"><span>'+icon('bed')+beds+' '+t('bedCount')+'</span><span>'+icon('box')+kits+' '+t('kitCount')+'</span><span>'+icon('van')+seats+' '+t('seatCount')+'</span></div>'
     b.onclick=()=>{
       if(hub!==i)chosen.clear()
       hub=i
       displayBeds()
       location.hash='#spaces'
     }
     $('#hub-cards').append(b)
   })
   zoom(zoomed)
   displayBeds()
 }
 function select(id){
   if(id!==area){area=id;hub=0;chosen.clear()}
   request++
   $('#find-me').disabled=false
   $('#geo-result').textContent=''
   zoomed=true
   refresh()
 }
 Object.entries(sites).forEach(([id,site])=>{
   const row=document.createElement('div')
   row.className='region'
   const locationPhoto=document.createElement('button')
   locationPhoto.className='location-photo'
   locationPhoto.dataset.area=id
   locationPhoto.hidden=true
   locationPhoto.innerHTML='<img src="assets/regions/'+id+'.webp" alt="" loading="lazy"><i>'+icon('plus')+'</i>'
   const b=document.createElement('button')
   b.className='pick-area'
   b.dataset.id=id
   b.innerHTML='<span>'+site.name+'<small>'+site.region+'</small></span><i>'+icon('check')+'</i>'
   b.onclick=()=>select(id)
   row.append(locationPhoto,b)
   $('#area-list').append(row)
 })
 $('#find-me').onclick=()=>{
   const task=++request
   const result=$('#geo-result')
   result.textContent=t('finding')
   $('#find-me').disabled=true
   const fallback=()=>{
     if(task!==request)return
     $('#find-me').disabled=false
     result.textContent=t('unavailable')
   }
   if(!navigator.geolocation){fallback();return}
   navigator.geolocation.getCurrentPosition(({coords})=>{
     if(task!==request)return
     const rad=Math.PI/180
     const distance=id=>{
       const [,,lat,lon]=geo[id]
       return Math.sin((lat-coords.latitude)*rad/2)**2+Math.cos(lat*rad)*Math.cos(coords.latitude*rad)*Math.sin((lon-coords.longitude)*rad/2)**2
     }
     select(Object.keys(geo).sort((a,b)=>distance(a)-distance(b))[0])
     result.textContent=t('nearest')+' · '+sites[area].name
   },fallback,{timeout:8000,enableHighAccuracy:false})
 }
 return {refresh,area:()=>area}
}
