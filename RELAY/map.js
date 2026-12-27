import {sites,match,services} from './planner.js'

// All capacity changes run locally against the same inventory as the planner.
export function initMap({$,t,review}){
 let area='delta',people=4,stepFree=false
 const lab=$('#lab')
 function compare(){
   const input={area,people,stepFree,needs:services}
   const {best,other}=match(input)
   const hubs=[best,...other]
   $('#group-size').value=people
   $('#capacity').innerHTML=hubs.map((h,i)=>`
    <article>
     <div class="eyebrow">0${i+1} &nbsp; / &nbsp; ${t(h.stepFree?'accessible':'stairs')}</div>
     <h3>${h.hub}</h3>
     ${h.lines.map(l=>`<div class="resource"><div class="row"><span>${t(l.key)}</span><b>${l.available} ${t({shelter:'bedCount',supplies:'kitCount',transport:'seatCount'}[l.key])}</b></div>
     <div class="meter"><span style="width:${100*l.covered/people}%"></span></div>
     <small>${l.missing?l.missing+' '+t('short'):l.covered+' / '+people+' '+t('covered')}</small></div>`).join('')}
     <button class="outline">${t('view')} ${h.hub} ↗</button>
    </article>`).join('')
   lab.querySelectorAll('article button').forEach((button,i)=>button.onclick=()=>review(input,i))
 }
 function refresh(){
   lab.innerHTML=`<div class="scenario">
    <div class="eyebrow"><b class="signal"></b>${t('badge')}</div>
    <h2>${t('map')}</h2><p>${t('mission')}</p>
    <div id="regions">${Object.entries(sites).map(([key,s])=>`<button data-region="${key}" aria-pressed="${area===key}"><img src="assets/regions/${key}.webp" alt=""><span>${s.name}<small>${s.region}</small></span></button>`).join('')}</div>
    <label for="party">${t('people')} &nbsp; <output id="group-size"></output></label>
    <input id="party" type="range" min="1" max="12" value="${people}">
    <label><input id="access" type="checkbox" ${stepFree?'checked':''}> ${t('access')}</label>
    <p>${t('warning')}</p></div><div id="capacity" aria-live="polite"></div>`
   const regions=lab.querySelectorAll('[data-region]')
   regions.forEach(b=>b.onclick=()=>{
    area=b.dataset.region
    regions.forEach(r=>r.setAttribute('aria-pressed',String(r===b)))
    compare()
   })
   $('#party').oninput=e=>{people=e.target.valueAsNumber;compare()}
   $('#access').onchange=e=>{stepFree=e.target.checked;compare()}
   compare()
 }
 return {refresh,area:()=>area}
}
