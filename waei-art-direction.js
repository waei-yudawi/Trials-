/* V25.0 — semantic decoration only. No content, auth or cloud writes. */
(()=>{'use strict';
const headings=[
 ['#wy14-knowledge > .wy14-k-head'],
 ['#wy14-lab-switch > .wy14-k-head'],
 ['#teamFieldSubTab-newsSubTab > div:first-child'],
 ['#teamFieldSubTab-volunteersSubTab > div:first-child'],
 ['#screen-anatomy > .bento-card:not(#wy11-impact-atlas) > div:first-child > div:first-child'],
 ['#screen-research > .bento-card > div:first-child'],
 ['#screen-calc .calculator-gradient > div:first-child'],
 ['#wy-refusal-v7 > .wy-v7-heading'],
 ['#wy-literature-section > .wy-lit-head'],
 ['#wy-community-hero'],
 ['#subSection-awarenessVideos > div:first-child','video-3d'],
 ['#timelineHealingWidget > .wy-v7-heading','lungs-3d']
];
function decorateHeadings(){
 for(const [sel,asset] of headings){const el=document.querySelector(sel);if(!el)continue;el.classList.add('wy24-art-heading');if(asset){el.dataset.wy24Local='1';el.style.setProperty('--wy24-local-art',`url('assets/depth/${asset}.webp?v=26.0')`);}}
}
function decorateHeadline(){
 // The cloud CMS can change the headline at any time. Highlight only the exact existing
 // ending, and never change the plain text or the owner's direct editing behavior.
 const hero=document.getElementById('heroHeadline');
 if(hero&&!document.documentElement.classList.contains('inline-text-edit-mode')&&!document.body.classList.contains('inline-text-edit-mode')&&!hero.querySelector('.wy24-emphasis')){
  const text=hero.textContent,match=text.match(/(?:يغي[ّ]?ر|يُغيّر|يغير)\s+حياة\s+كاملة[.!؟]?\s*$/u);
  if(match&&match.index>0){const span=document.createElement('span');span.className='wy24-emphasis';span.textContent=match[0];hero.replaceChildren(document.createTextNode(text.slice(0,match.index)),span);}
 }
}
function init(){decorateHeadings();decorateHeadline();const hero=document.getElementById('heroHeadline');if(hero)new MutationObserver(decorateHeadline).observe(hero,{childList:true,subtree:true,characterData:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
