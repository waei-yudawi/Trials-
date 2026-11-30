(()=>{'use strict';
const allowed=new Set(['home','knowledge','team-field','anatomy','lab','research','calc','sayno','literature','community'].map(x=>'screen-'+x));
const positions=new Map();let navigating=false;
const current=()=>[...allowed].find(id=>{const e=document.getElementById(id);return e&&!e.classList.contains('hidden')})||'screen-home';
function urlFor(id,part=''){const u=new URL(location.href);u.searchParams.set('wyv','39.0');u.hash=id==='screen-home'&&!part?'':id+(part?'/'+part:'');return u;}
function partGo(part){if(['classic','vape','plant-lab'].includes(part)){window.waeiV14?.setLab(part==='plant-lab'?'plant':part);requestAnimationFrame(()=>document.getElementById('wy14-lab-switch')?.scrollIntoView({block:'start',behavior:'instant'}));return;}const tabs={addiction:0,plants:1,refusal:2,guide:3,withdrawal:4};if(!(part in tabs))return;window.waeiV7?.tab(tabs[part]);const target=part==='plants'?'wy-plant-safety':'wy-v7-panel-'+tabs[part];requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({block:'start',behavior:'instant'}));}
function install(){const original=window.switchMainScreen;if(typeof original!=='function'||original.__wy36)return;function wrapped(id,...args){const before=current();positions.set(before,window.scrollY);const result=original.call(this,id,...args);const actual=current();if(actual!==before){if(!navigating)history.pushState(null,'',urlFor(actual));requestAnimationFrame(()=>window.scrollTo({top:positions.get(actual)||0,behavior:'instant'}));}return result;}wrapped.__wy36=true;window.switchMainScreen=wrapped;}
window.waei36Go=(id,part)=>{if(!allowed.has(id))return;window.switchMainScreen(id);if(current()!==id)return;history.replaceState(null,'',urlFor(id,part));partGo(part);};
function fromURL(){const [id,part]=location.hash.slice(1).split('/');const target=allowed.has(id)?id:'screen-home';navigating=true;try{window.switchMainScreen(target);if(current()===target&&part)partGo(part);}finally{navigating=false;}}
window.waei36Flip=(card,focus=false)=>{if(!card)return;const flipped=card.classList.toggle('is-flipped');for(const [sel,hidden] of [['.waei-flip-front',flipped],['.waei-flip-back',!flipped]]){const face=card.querySelector(sel);if(!face)continue;face.inert=hidden;face.setAttribute('aria-hidden',String(hidden));if(focus&&!hidden)face.querySelector('button')?.focus({preventScroll:true});}};
function start(){install();if(location.hash)fromURL();window.addEventListener('popstate',fromURL);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,0),{once:true});else setTimeout(start,0);
})();

