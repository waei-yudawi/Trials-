/* V40 touch navigation and animated savings. No network or external sound files. */
(()=>{'use strict';const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('wy8-no-motion');
let pile=[],last=null,lastSound=0,ctx=null,fxTimer=0;
function svg(tag,attrs){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;}
function coin(x,y,r,angle=0){const g=svg('g',{transform:`translate(${x} ${y}) rotate(${angle})`});g.append(svg('ellipse',{cx:0,cy:2,rx:r,ry:r*.43,fill:'#777777'}),svg('ellipse',{cx:0,cy:0,rx:r,ry:r*.43,fill:'url(#wy40-gold)',stroke:'#777777','stroke-width':.9}),svg('ellipse',{cx:0,cy:0,rx:r*.72,ry:r*.29,fill:'none',stroke:'#ffffff','stroke-width':.9}));return g;}
function initPile(){const host=$('wy40-coin-pile');if(!host||pile.length)return;for(let row=0;row<9;row++){for(let col=0;col<6;col++){const x=62+col*27+(row%2?7:0),y=211-row*14+(col%3-1)*1.4;const wrap=svg('g',{class:'wy40-coin'});wrap.append(coin(x,y,14.5,(col%3-1)*9));host.append(wrap);pile.push(wrap);}}}
function sound(){if($('wy-premium-audio-toggle')?.getAttribute('aria-pressed')!=='true'||performance.now()-lastSound<220||document.hidden)return;lastSound=performance.now();try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx??=new AC();if(ctx.state==='suspended')ctx.resume().catch(()=>{});const start=ctx.currentTime;[1180,1850,2490].forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(.022/(i+1),start+.006);g.gain.exponentialRampToValueAtTime(.0001,start+.14+i*.018);o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+.19);});}catch{}}
function floating(){const host=$('wy40-floating-coins');if(!host||reduced())return;host.replaceChildren();clearTimeout(fxTimer);for(let i=0;i<3;i++){const wrap=svg('g',{class:'wy40-falling-coin'});wrap.style.animationDelay=`${i*85}ms`;wrap.append(coin(130+(i-1)*16,26-i*8,11,(i-1)*22));host.append(wrap);}for(let i=0;i<2;i++){const wrap=svg('g',{class:'wy40-rising-coin'});wrap.style.animationDelay=`${i*110}ms`;wrap.append(coin(i?210:48,113+i*8,8,(i?1:-1)*25));host.append(wrap);}fxTimer=setTimeout(()=>host.replaceChildren(),1400);}
function update(daily){if(!$('wy40-jar-stage'))return;initPile();const n=Math.max(0,Number(daily)||0),count=n===0?0:Math.max(3,Math.round(54*Math.log1p(n)/Math.log1p(2800)));pile.forEach((e,i)=>e.classList.toggle('on',i<count));const visible=!$('screen-calc')?.classList.contains('hidden');if(last!==null&&n>last&&visible){floating();sound();}last=n;}
window.waei40Jar=Object.freeze({update});
function setupTeenReasons(){const root=$('wy-teen-reasons');if(!root||root.dataset.wy40ReasonsBound)return;root.dataset.wy40ReasonsBound='true';root.addEventListener('click',e=>{const b=e.target.closest('[data-wy40-reason]');if(!b||!root.contains(b))return;const active=b.getAttribute('aria-pressed')==='true';for(const card of root.querySelectorAll('[data-wy40-reason]'))card.setAttribute('aria-pressed',String(!active&&card===b));const detail=$('wy40-reason-detail'),title=$('wy40-reason-detail-title'),text=$('wy40-reason-detail-text');if(!detail||!title||!text)return;if(active){detail.hidden=true;title.textContent='';text.textContent='';return;}title.textContent=b.dataset.title||'';text.textContent=b.dataset.description||'';detail.hidden=false;});}

function bindNewsPhotoDepth(root){
 const host=root||$('newsGridContainer');if(!host)return;
 host.querySelectorAll('.wy-news-media').forEach(media=>{
  if(media.dataset.wy40DepthBound==='true')return;
  const img=media.querySelector('img');if(!img)return;
  media.dataset.wy40DepthBound='true';let start=null;
  media.addEventListener('pointerdown',event=>{
   if(event.target.closest('button,video,iframe'))return;
   if(event.pointerType==='mouse'&&event.button!==0)return;
   start={x:event.clientX,y:event.clientY};media.classList.add('wy-news-depth-drag');
  },{passive:true});
  media.addEventListener('pointermove',event=>{
   if(!start)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;
   if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy)*1.15)return;
   const shift=Math.max(-42,Math.min(42,dx));
   img.style.transition='none';
   img.style.transform=`translate3d(${shift*.18}px,0,18px) rotateY(${shift*.075}deg) scale(.985)`;
  },{passive:true});
  const release=()=>{start=null;img.style.transition='transform .25s ease,filter .25s ease';img.style.transform='';media.classList.remove('wy-news-depth-drag');};
  media.addEventListener('pointerup',release,{passive:true});
  media.addEventListener('pointercancel',release,{passive:true});
 });
}
function setupNewsPhotoDepth(){
 const host=$('newsGridContainer');if(!host)return;
 bindNewsPhotoDepth(host);
 if(host.dataset.wy40DepthObserver==='true')return;
 host.dataset.wy40DepthObserver='true';
 const observer=new MutationObserver(()=>bindNewsPhotoDepth(host));
 observer.observe(host,{childList:true,subtree:true});
}

function setup(){initPile();setupTeenReasons();setupNewsPhotoDepth();const journey=$('wy40-journey');if(journey){let start=null;journey.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;start={x:e.clientX,y:e.clientY,id:e.pointerId};},{passive:true});journey.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const x=e.clientX-start.x,y=e.clientY-start.y;start=null;if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.2)window.waeiV7?.storyMove(x>0?1:-1);},{passive:true});journey.addEventListener('pointercancel',()=>start=null);journey.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();window.waeiV7?.storyMove(e.key==='ArrowLeft'?1:-1);}});for(const n of ['arrival','reward','habit','without','cycle']){const image=new Image();image.src=`assets/depth/wy40/journey-${n}.webp?v=40.11`;}}
 if(typeof window.updateFinancialCalc==='function')window.updateFinancialCalc();else update(30);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
