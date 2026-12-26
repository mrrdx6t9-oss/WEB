import {services,sites,match} from './planner.js'
import {words} from './languages.js'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const icons={
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon:'<path d="M21 14a9.5 9.5 0 0 1-11-11A9.5 9.5 0 1 0 21 14Z"/>',
  spark:'<path d="M10 3c.9 6.9 2.6 8.7 9 10-6.4 1.1-8.1 3-9 9-1-6-2.9-8-9-9 6.1-1.3 8-3.1 9-10ZM19 1v6m-3-3h6"/>',
  up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
  down:'<path d="m6 9 6 6 6-6"/>',menu:'<path d="M4 8h16M4 16h16"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
  left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',diagonal:'<path d="M5 19 19 5M6 5h13v13"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.6"/>',plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
  house:'<path d="m2 11 9-8a1.6 1.6 0 0 1 2 0l9 8M4.2 9.3V20q0 1 1 1H10v-6h4v6h4.8q1 0 1-1V9.3"/><path d="M12 12c-4.6-2.9-1.6-5.1 0-3.4 1.6-1.7 4.6.5 0 3.4Z"/>',
  box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5v4"/>',
  van:'<path d="M2 17V7q0-2 2-2h10q1.5 0 2.5 1.5L21 12q1 .7 1 2v3h-2m-5 0H9m-5 0H2m11-12v7h8M5 9h5M5 12h3"/><circle cx="6.5" cy="17" r="2.5"/><circle cx="17.5" cy="17" r="2.5"/>'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(['van','box','house'].includes(k)?1.4:1.75)+'" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>'
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const planner=$('#planner'),viewer=$('#viewer')
const read=k=>{try{return localStorage.getItem('relay-'+k)}catch{return null}}
const write=(k,v)=>{try{localStorage.setItem('relay-'+k,v)}catch{}}
function theme(day){
  document.body.classList.toggle('day',day)
  $('#theme').innerHTML=icon(day?'moon':'sun')
  $('#theme').setAttribute('aria-pressed',String(day))
  $('meta[name=theme-color]').content=day?'#f8f6ee':'#071d1d'
}
theme(read('mode')==='day')
$('#theme').onclick=()=>{const day=!document.body.classList.contains('day');theme(day);write('mode',day?'day':'night')}
function menu(open){$('#nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',String(open));$('#menu').innerHTML=icon(open?'close':'menu')}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.composedPath().includes($('#menu'))&&$('#nav').classList.contains('open'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})

let scene=0
function move(delta){
  scene=(scene+delta+3)%3
  const previous=$('#scene'), next=previous.cloneNode(false)
  next.src='assets/'+['river','camp','kits'][scene]+'.webp'
  next.onload=()=>{if(next.src.endsWith('/'+['river','camp','kits'][scene]+'.webp'))previous.replaceWith(next)}
  $('#counter').textContent='0'+(scene+1)
  $('.rail b').style.transform='translateX('+scene*100+'%)'
}
$('#prev').onclick=()=>move(-1)
$('#next').onclick=()=>move(1)
// Keep a direct path back to the three choices anywhere below the hero.
new IntersectionObserver(([entry])=>{
  $('.return-services').hidden=entry.boundingClientRect.bottom>=0
},{threshold:0}).observe($('.opening'))
const map=$('.map')
function zoom(close){
  map.classList.toggle('close',close)
  $('#zoom').setAttribute('aria-pressed',String(close))
  $('#zoom').innerHTML=icon(close?'minus':'plus')
}
$('#zoom').onclick=()=>zoom(!map.classList.contains('close'))
Object.entries(sites).forEach(([id,site],i)=>{
  const b=document.createElement('button')
  const row=document.createElement('div')
  row.className='region'
  b.className='pick-area'
  b.innerHTML='<span>'+site.name+'<small>'+site.region+'</small></span><i>'+icon('diagonal')+'</i>'
  const locationPhoto=document.createElement('button')
  locationPhoto.className='location-photo'
  locationPhoto.dataset.area=id
  locationPhoto.hidden=true
  locationPhoto.innerHTML='<img loading="lazy" decoding="async" src="assets/regions/'+id+'.webp" alt=""><i>'+icon('plus')+'</i>'
  row.onmouseenter=row.onfocusin=()=>{
    $('#map-region').textContent=site.name
    map.style.setProperty('--x',[72.74,73.33,72][i]+'%')
    map.style.setProperty('--y',[36.65,34.88,33.72][i]+'%')
    zoom(true)
  }
  b.onclick=()=>form({area:id,people:4,needs:services,stepFree:false})
  row.append(locationPhoto,b)
  $('#area-list').append(row)
})
const english=Object.fromEntries($$('[data-t]').map(n=>[n.dataset.t,n.textContent]))
let lang='en'
const t=k=>words[lang]?.[k]??words.en[k]??english[k]
function language(v){
  lang=['en','bn','hi'].includes(v)?v:'en'
  document.documentElement.lang=lang
  $('#lang').value=lang
  $('#lang-code').textContent=lang.toUpperCase()
  $$('[data-t]').forEach(el=>el.textContent=t(el.dataset.t))
  $$('.location-photo').forEach(el=>el.setAttribute('aria-label',t('photo')+' · '+sites[el.dataset.area].name))
}
language(read('lang'))
$('#lang').onchange=e=>{language(e.target.value);write('lang',lang)}
function panel(title,content){
  planner.innerHTML='<div class="row"><span class="eyebrow">'+t('badge')+'</span><button class="circle" aria-label="Close" data-close>'+icon('close')+'</button></div><h2 id="plan-title" tabindex="-1">'+title+'</h2>'+content
  planner.querySelector('[data-close]').onclick=()=>planner.close()
  if(!planner.open)planner.showModal()
  $('#plan-title').focus()
  planner.scrollTop=0
}
function form(input){
  panel(t('start'),'<p>'+t('warning')+'</p><form id="plan-form"><div class="formline"><label>'+t('area')+'<select name="area">'+Object.entries(sites).map(([k,s])=>'<option value="'+k+'" '+(k===input.area?'selected':'')+'>'+s.name+'</option>').join('')+'</select></label><label>'+t('people')+'<input type="number" min="1" max="12" name="people" value="'+input.people+'" required></label></div><fieldset><legend>'+t('choose')+'</legend>'+services.map(k=>'<label><input type="checkbox" name="needs" value="'+k+'" '+(input.needs.includes(k)?'checked':'')+'>'+t(k)+'</label>').join('')+'</fieldset><label><input type="checkbox" name="access" '+(input.stepFree?'checked':'')+'>'+t('access')+'</label><button class="primary" id="compare">'+t('compare')+'<i>'+icon('arrow')+'</i></button></form>')
  const f=$('#plan-form')
  f.onchange=()=>$('#compare').disabled=!f.querySelector('[name=needs]:checked')
  f.onsubmit=e=>{
    e.preventDefault()
    const data=new FormData(f)
    review({area:data.get('area'),people:Number(data.get('people')),needs:data.getAll('needs'),stepFree:data.has('access')})
  }
}
$$('[data-plan]').forEach(b=>b.onclick=()=>form({area:'delta',people:4,needs:b.dataset.plan==='all'?services:[b.dataset.plan],stepFree:false}))
function review(input,chosen=0,saved=false){
  const result=match(input)
  if(!result.ok)return
  const options=[result.best,...result.other], hub=options[chosen]
  const area=sites[input.area].name+' · '+input.people+' '+(lang==='en'?(input.people===1?'person':'people'):t('people'))
  const lines=hub.lines.map(l=>'<div class="row"><span>'+t(l.key)+'</span><strong>'+l.covered+' / '+input.people+'</strong><small>'+(l.missing?l.missing+' '+t('short'):t('covered'))+'</small></div>').join('')
  panel(saved?t('ready'):(hub.complete?t('full'):t('partial')),
    '<p>'+area+'</p><div class="hub"><strong>'+hub.hub+'</strong><small>'+t(hub.stepFree?'accessible':'stairs')+'</small></div><p>'+t('unit')+'</p><div class="results">'+lines+'</div><p>'+t('warning')+'</p>'+
    (!saved&&options.length>1?'<button class="back" id="alternate">'+t('view')+' '+options[1-chosen].hub+'</button>':'')+
    '<button class="primary" id="save">'+t(saved?'download':'confirm')+'</button><button class="back" id="edit">'+t('edit')+'</button>')
  $('#edit').onclick=()=>form(input)
  if($('#alternate'))$('#alternate').onclick=()=>review(input,1-chosen)
  $('#save').onclick=()=>{
    if(!saved){review(input,chosen,true);return}
    const content=['RELAY — SIMULATION ONLY',t('warning'),area,hub.hub,t(hub.stepFree?'accessible':'stairs'),t('unit'),...hub.lines.map(l=>t(l.key)+' '+l.covered+'/'+input.people+' · '+l.missing+' '+t('short'))].join('\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}))
    a.download='RELAY-practice-plan.txt'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
}
window.addEventListener('relay:review',e=>review(e.detail))

let photos=[],selection=[],sequence=[],active=0,shown=0
const thumbnail=p=>p.area?'assets/regions/'+p.area+'.webp':'assets/field/'+p.id+'.webp'
const gallery=$('#gallery')
function more(){
  const fragment=document.createDocumentFragment()
  selection.slice(shown,shown+9).forEach(p=>{
    const b=document.createElement('button')
    b.dataset.photo=photos.indexOf(p)
    b.innerHTML='<picture><img loading="lazy" decoding="async" alt=""></picture><small></small>'
    b.querySelector('img').src=thumbnail(p)
    b.querySelector('img').alt=p.title
    b.querySelector('small').textContent=p.id+'  /  '+p.cat
    fragment.append(b)
  })
  gallery.append(fragment)
  shown=gallery.childElementCount
  $('#photo-count').textContent=shown+' / '+selection.length
  $('#more').hidden=shown>=selection.length
}
function filter(country){
  selection=photos.filter(p=>country==='all'||p.country===country)
  $$('[data-country]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.country===country)))
  gallery.replaceChildren()
  shown=0
  more()
}
$$('[data-country]').forEach(b=>b.onclick=()=>filter(b.dataset.country))

// Keep the small preview visible while the visitor's chosen original loads.
// A slow response must never replace the next photograph in the viewer.
let pending
function cancelOriginal(){
  if(!pending)return
  pending.onload=pending.onerror=null
  pending.removeAttribute('src')
  pending=null
}
viewer.onclose=cancelOriginal
function show(n,focus='dismiss'){
  if(!sequence.length)return
  cancelOriginal()
  active=(n+sequence.length)%sequence.length
  const p=sequence[active]
  viewer.classList.remove('wide')
  viewer.innerHTML='<div class="row"><button class="circle" id="prior" aria-label="Previous photo">'+icon('left')+'</button><span aria-live="polite"></span><button class="circle" id="later" aria-label="Next photo">'+icon('right')+'</button><button class="circle" id="dismiss" aria-label="Close">'+icon('close')+'</button></div>'+
    '<div class="photo-frame"><img alt=""></div><div class="details-row"><div><h2></h2><p class="author"></p><p class="source"><a target="_blank" rel="noopener noreferrer"></a> · <a target="_blank" rel="noopener noreferrer"></a> · <span></span></p></div>'+
    '<div class="origin"><button class="outline" id="load-photo"></button><p role="status"></p><a id="original" target="_blank" rel="noopener noreferrer"></a></div></div>'
  $('#viewer .row span').textContent=(active+1)+' / '+sequence.length
  const preview=$('#viewer img')
  preview.src=thumbnail(p)
  preview.alt=$('#viewer h2').textContent=p.title
  $('#viewer .author').textContent=p.by
  $('.source a').href=p.page
  $('.source a').textContent=p.source
  $('.source a:last-of-type').href=p.terms||p.page
  $('.source a:last-of-type').textContent=p.license
  $('.source span').textContent=t('preview')
  $('#original').href=p.src
  $('#original').textContent=t('original')+' · '+p.w+' × '+p.h+' ↗'
  const load=$('#load-photo'),status=$('#viewer [role=status]')
  load.textContent=t('load')+' · '+(p.bytes/1e6).toFixed(1)+' MB'
  load.onclick=()=>{
    $('#dismiss').focus({preventScroll:true})
    load.disabled=true
    status.textContent=t('loading')
    const original=pending=new Image()
    original.alt=p.title
    original.referrerPolicy='no-referrer'
    original.decoding='async'
    original.onload=()=>{
      pending=null
      preview.replaceWith(original)
      viewer.classList.add('wide')
      $('.source span').textContent=t('loaded')
      status.textContent=''
      load.hidden=true
      $('#original').focus({preventScroll:true})
    }
    original.onerror=()=>{
      pending=null
      status.textContent=t('failed')
      load.disabled=false
    }
    original.src=p.src
  }
  $('#dismiss').onclick=()=>viewer.close()
  $('#prior').onclick=()=>show(active-1,'prior')
  $('#later').onclick=()=>show(active+1,'later')
  if(!viewer.open)viewer.showModal()
  viewer.scrollTop=0
  $('#'+focus).focus({preventScroll:true})
}
viewer.onkeydown=e=>{
  if(e.key==='ArrowLeft')show(active-1,'prior')
  if(e.key==='ArrowRight')show(active+1,'later')
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-photo]')
  if(!b||!photos.length)return
  sequence=gallery.contains(b)?selection:photos
  show(sequence.indexOf(photos[Number(b.dataset.photo)]))
})
$('#more').onclick=()=>{
  const start=shown
  more()
  gallery.children[start]?.focus({preventScroll:true})
}
fetch('photos.json').then(r=>r.json()).then(list=>{
  photos=list
  $$('.location-photo').forEach(b=>{
    const index=photos.findIndex(p=>p.area===b.dataset.area)
    if(index<0)return
    b.dataset.photo=index
    b.hidden=false
  })
  $$('.collage button').forEach(b=>{
    const img=new Image()
    img.loading='lazy'
    img.src=thumbnail(photos[b.dataset.photo])
    img.alt=''
    b.append(img)
  })
  filter('all')
}).catch(()=>{
  gallery.textContent='Photos unavailable. Reload to retry.'
  $('#more').hidden=$('#filters').hidden=true
  $$('.collage button').forEach(b=>b.disabled=true)
})
