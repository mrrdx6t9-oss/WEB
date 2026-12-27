import {initCover} from './cover.js'
import {initField} from './field.js'
import {services,sites,match} from './planner.js'
import {words} from './languages.js'
import {icon} from './icons.js'
import {labels} from './labels.js'
import {initCollage} from './collage.js'
import {initMap} from './map.js'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
for(const child of $$('#services > :is(.cards,.primary,.warning)'))$('#quick').append(child.cloneNode(true))
const cover=initCover({$,$$,icon})
const planner=$('#planner'),viewer=$('#viewer')
const read=k=>{try{return localStorage.getItem('relay-'+k)}catch{return null}}
const write=(k,v)=>{try{localStorage.setItem('relay-'+k,v)}catch{}}
const english=Object.fromEntries($$('[data-t]').map(n=>[n.dataset.t,n.textContent]))
let lang='en', day=true
const t=k=>labels[lang]?.[k]??words[lang]?.[k]??labels.en[k]??words.en[k]??english[k]
function sky(reset=true){
  $('#celestial').className='orb'
  $('#sky-theme i').innerHTML=icon(day?'moon':'sun')
  $('#sky-hint').textContent=t(day?'place':'nightPlace')
  if(reset)$('#landscape').classList.remove('placed')
}
function theme(value){
  day=value
  document.body.classList.toggle('day',day)
  $('#theme').innerHTML='<span class="orb"></span>'
  cover.mode(day)
  $('#theme').setAttribute('aria-label',day?'Switch to night':'Switch to day')
  $('#theme').setAttribute('aria-pressed',String(day))
  $('meta[name=theme-color]').content=day?'#f7f6f1':'#161a19'
  sky()
}
theme(read('mode')!=='night')
$('#theme').onclick=$('#sky-theme').onclick=()=>{theme(!day);write('mode',day?'day':'night')}
const landscape=$('#landscape')
function place(e){
  const box=landscape.getBoundingClientRect()
  const x=e.type==='click'&&!e.detail?65:100*(e.clientX-box.left)/box.width
  const y=e.type==='click'&&!e.detail?30:100*(e.clientY-box.top)/box.height
  landscape.style.setProperty('--cx',Math.max(10,Math.min(x,90))+'%')
  landscape.style.setProperty('--cy',Math.max(14,Math.min(y,57))+'%')
}
landscape.onpointermove=e=>{if(!landscape.classList.contains('placed'))place(e)}
landscape.onclick=e=>{place(e);landscape.classList.add('placed')}
const atlas=initMap({$, $$, t, icon, review})
const collage=initCollage({$, $$, t, icon, form, getArea:atlas.area})
function language(v){
  lang=['en','bn','hi'].includes(v)?v:'en'
  document.documentElement.lang=lang
  $('#lang').value=lang
  $('#lang-code').textContent=lang.toUpperCase()
  $$('[data-t]').forEach(el=>el.textContent=t(el.dataset.t))
  cover.language(lang,t)
  atlas.refresh()
  collage.refresh()
  sky(false)
  menuLabel()
}
language(read('lang'))
$('#lang').onchange=e=>{language(e.target.value);write('lang',lang)}
const menu=$('#menu'), nav=$('#nav')
function toggle(open){
  nav.hidden=!open
  menu.setAttribute('aria-expanded',String(open))
}
menu.onclick=()=>toggle(nav.hidden)
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){toggle(false);menu.focus()}})
document.addEventListener('focusin',e=>{if(!e.target.closest('.navigator'))toggle(false)})
function menuLabel(){
 const current=$('#nav a[aria-current]') || $('#nav a')
 $('#menu span').textContent=current.textContent
}
let column='home'
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function go(hash,initial=false){
  const ids={map:'map',regions:'map',buildings:'map',spaces:'map',about:'about',how:'about'}
  const key=hash.slice(1), next=Object.hasOwn(ids,key)?ids[key]:'home'
  const changed=next!==column
  column=next
  $$('[data-column]').forEach(el=>{el.hidden=el.dataset.column!==column})
  $$('[data-view]').forEach(el=>{
    if(el.dataset.view===column)el.setAttribute('aria-current','page')
    else el.removeAttribute('aria-current')
  })
  menuLabel()
  let target=['journal','sky','assistant','about','how','buildings','spaces','map'].includes(key)?document.getElementById(key):null
  if(key==='cutouts')target=$('#cutouts')
  if(next==='map'&&!target)target=$('#map')
  const top=key==='cutouts'?collage.start():target?target.getBoundingClientRect().top+window.scrollY-$('header').offsetHeight:0
  window.scrollTo({top,behavior:changed||initial||motion.matches?'instant':'smooth'})
  if(changed&&!motion.matches)$('[data-column="'+next+'"]').animate([{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'})
  if(key==='services')$('#quick .service').focus({preventScroll:true})
  refreshShortcut()
}
function refreshShortcut(){
  document.body.classList.toggle('scenic',column==='home'&&window.scrollY<innerHeight*.38)
  $('.return-services').hidden=column!=='home'||$('#cutouts').getBoundingClientRect().bottom>innerHeight*.58
}
window.addEventListener('resize',refreshShortcut)
window.addEventListener('scroll',refreshShortcut,{passive:true})
if('scrollRestoration' in history)history.scrollRestoration='manual'
window.addEventListener('hashchange',()=>go(location.hash))
document.addEventListener('click',e=>{
  const anchor=e.target.closest('a[href^="#"]')
  if(!anchor||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(location.hash!==anchor.hash)history.pushState(null,'',anchor.hash)
  go(anchor.hash)
})
go(location.hash,true)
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
$$('[data-plan]').forEach(b=>b.onclick=()=>form({area:atlas.area(),people:4,needs:b.dataset.plan==='all'?services:[b.dataset.plan],stepFree:false}))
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

const connectField=initField({$,t})
$('#example').onclick=()=>form({area:'river',people:6,needs:services,stepFree:true})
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
  connectField(list)
  cover.load(list)
  filter('all')
}).catch(()=>{
  gallery.textContent='Photos unavailable. Reload to retry.'
  $('#more').hidden=$('#filters').hidden=true
  $$('[data-photo]').forEach(b=>b.disabled=true)
})

