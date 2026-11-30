/* V37: educational plant laboratory and short knowledge check. Source: campaign files. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const sound=k=>window.waei29Sound?.play(k);
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('wy8-no-motion');
  const stages=[
    {name:'النبات',title:'من نبات طبيعي إلى مواد ضارة',image:'plant-fresh',text:'النبات بحد ذاته طبيعي، لكن استنشاق دخان احتراقه ليس مثل شرب الشاي العشبي. الشاي يصل إلى المعدة، أما الدخان فيدخل إلى الرئتين.',action:'اكتشف مرحلة التجفيف'},
    {name:'التجفيف',title:'ماذا يحدث عند الخلط؟',image:'plant-dried',text:'قد تُخلط الأوراق المجففة بالتبغ أو النيكوتين أو مواد كيميائية أخرى. قد لا يعرف الشخص نوع المواد المضافة أو كميتها.',action:'شاهد الاحتراق الافتراضي'},
    {name:'الاحتراق',title:'الحرارة تغيّر مكونات النبات',image:'plant-combustion',text:'عند احتراق الأوراق أو الخلطات، تتحلل بعض مكوناتها وقد تتكون مواد كيميائية جديدة ضارة. المشكلة ليست في كون النبات طبيعياً، بل في حرقه واستنشاق دخانه.',action:'اكشف نواتج الدخان'},
    {name:'النواتج',title:'ماذا يدخل إلى جسمك؟',image:'plant-emissions',text:'قد يحتوي الدخان على أول أكسيد الكربون والقطران والجسيمات الدقيقة ومواد كيميائية ضارة. وإذا أُضيف النيكوتين بكمية غير معروفة، فقد يزداد خطر الإدمان. كل هذا قد يضر رئتيك وصحتك.',action:'أعد التجربة'}
  ];
  const questions=[
    {image:'plant-fresh',q:'قال صديقك: «أوراق النباتات طبيعية، يعني تدخينها آمن». ما رأيك؟',options:['صحيح، لأنها طبيعية.','خطأ، لأن حرقها قد ينتج مواد ضارة.'],correct:1,why:'طبيعي لا يعني آمناً؛ المهم ما ينتج عن الاحتراق وما يدخل إلى الرئتين.'},
    {image:'plant-emissions',q:'لو كانت الخلطة خالية من النيكوتين، هل يصبح دخانها آمناً؟',options:['لا، فقد يحتوي الدخان على مواد ضارة.','نعم، فالنيكوتين هو الضرر الوحيد.'],correct:0,why:'الضرر لا يقتصر على النيكوتين. قد ينتج عن الاحتراق القطران وأول أكسيد الكربون والجسيمات الدقيقة.'},
    {image:'plant-dried',q:'هل استنشاق دخان الأعشاب يشبه شرب الشاي العشبي؟',options:['نعم، لأن المصدر نبات واحد.','لا، فالشرب يختلف عن الحرق والاستنشاق.'],correct:1,why:'الشاي يصل إلى المعدة، أما الدخان الناتج عن الحرق فيدخل إلى الرئتين.'}
  ];
  const art=(name,alt)=>`<img class="wy37-plant-art" src="assets/depth/${name}.webp?v=40.0" alt="${alt}" decoding="async" loading="lazy">`;
  let stage=0,visited=new Set([0]),q=0,answer=-1,score=0;
  function lab(){
    const el=$('wy37-lab');if(!el)return;const x=stages[stage];
    el.innerHTML=`<div class="wy37-status"><strong>المرحلة ${stage+1} من ${stages.length}</strong><span>اكتشفت ${visited.size} من 4</span></div>
      <div class="wy37-segments" aria-hidden="true">${stages.map((_,i)=>`<span class="${visited.has(i)?'is-done':''}"></span>`).join('')}</div>
      <div class="wy37-stage-art">${art(x.image,x.title)}<span class="wy37-stage-badge">${x.name}</span></div>
      <div class="wy37-steps" aria-label="مراحل تحول النبات">${stages.map((n,i)=>`<button type="button" class="wy-v7-step ${stage===i?'is-active':''}" aria-pressed="${stage===i}" data-wy37-stage="${i}">${n.name}</button>`).join('')}</div>
      <div class="wy37-info"><h4>${x.title}</h4><p>${x.text}</p>${stage===3?'<p class="wy37-summary">لا تخلّي كلمة «طبيعي» تخدعك؛ اختر الهواء النقي.</p>':''}</div>
      <button type="button" class="wy-v7-button wy37-next" data-wy37-next>${x.action} <span aria-hidden="true">${stage===3?'↻':'←'}</span></button>
      ${stage===3?'<button type="button" class="wy36-link" data-wy37-goquiz>اختبر فهمك الآن ←</button>':''}`;
  }
  const facts=[
    ['من نبات طبيعي إلى مواد ضارة','plant-fresh','عند تجفيف الأوراق وحرقها تتغير مكوناتها بفعل الحرارة والاحتراق، وقد تنتج مواد جديدة سامة وضارة. ليست المشكلة في كون النبات طبيعياً، بل في استنشاق دخانه.'],
    ['ماذا يحدث عند الخلط والاحتراق؟','plant-dried','قد تُخلط الأوراق بالتبغ أو النيكوتين أو مواد كيميائية أخرى. عند تعرض الخليط للحرارة تتحلل بعض مكوناته وتتفاعل، وقد تتكون مواد غير معروفة التأثير.'],
    ['ماذا يدخل إلى جسمك؟','plant-emissions','قد يحتوي الدخان على أول أكسيد الكربون والقطران والجسيمات الدقيقة ومواد كيميائية ضارة. وإذا أُضيف النيكوتين، فقد تزيد كمية غير معروفة منه خطر الإدمان.']
  ];
  function factCards(show){let root=$('wy39-plant-facts');if(!root){root=document.createElement('section');root.id='wy39-plant-facts';root.className='wy39-facts';$('wy37-quiz').after(root);}root.hidden=!show;if(!root.childElementCount)root.innerHTML=`<h4>اكتشف 3 حقائق</h4><p>اضغط على كل بطاقة لتكتشف المعلومة.</p><div class="wy39-fact-list">${facts.map(([title,image,text],i)=>`<details class="wy-pdf-card"><summary><span class="wy-pdf-number">0${i+1}</span><span>${title}</span></summary><div class="wy39-fact-body">${art(image,title)}<p>${text}</p></div></details>`).join('')}</div><p class="wy39-plant-close">النبات طبيعي، لكن الخلط والحرق يغيّران كل شيء. لا تخلّي كلمة «طبيعي» تخدعك؛ اختر صحتك والهواء النقي.</p>`;if(!show)root.querySelectorAll('details').forEach(x=>x.open=false);}
  function quiz(){
    const el=$('wy37-quiz');if(!el)return;
    const done=q===questions.length;factCards(q>0||answer>=0);
    el.innerHTML=`<div class="wy37-status"><strong>${done?'اكتمل الاختبار':`السؤال ${q+1} من ${questions.length}`}</strong><span>الإجابات الصحيحة: ${score}</span></div>
      <div class="wy37-segments" role="progressbar" aria-label="الأسئلة المجابة" aria-valuemin="0" aria-valuemax="${questions.length}" aria-valuenow="${q+(answer>=0?1:0)}">${questions.map((_,i)=>`<span class="${i<q||i===q&&answer>=0?'is-done':''}"></span>`).join('')}</div>`;
    if(done){el.insertAdjacentHTML('beforeend',`<div class="wy37-result"><div class="wy37-result-ring" aria-label="نتيجة ${score} من ${questions.length}">${score}<small>/ ${questions.length}</small></div><h4>${score===questions.length?'ممتاز! اكتشفت الحقائق كلها':'أحسنت على إكمال التجربة!'}</h4><p>${score===questions.length?'صرت تعرف لماذا لا يعني «طبيعي» أنه آمن.':'راجع ما اكتشفته في المختبر، ثم جرّب مرة أخرى.'}</p></div><button type="button" class="wy-v7-button wy37-next" data-wy37-reset>جرّب مرة أخرى ↻</button><button type="button" class="wy36-link" data-wy37-golab>عد إلى المختبر ←</button>`);return;}
    const x=questions[q];
    el.insertAdjacentHTML('beforeend',`<div class="wy37-question-head">${art(x.image,'رسم توضيحي للنبات')}<h4>${x.q}</h4></div><div class="wy37-options">${x.options.map((v,i)=>`<button type="button" class="wy-pdf-choice wy37-option ${answer>=0&&i===x.correct?'is-correct':''} ${answer>=0&&i===answer&&i!==x.correct?'is-wrong':''}" aria-pressed="${answer===i}" data-wy37-answer="${i}" ${answer>=0?'disabled':''}><span class="wy37-option-mark" aria-hidden="true">${answer>=0&&i===x.correct?'✓':answer===i?'×':i===0?'أ':'ب'}</span><span>${v}</span></button>`).join('')}</div>${answer>=0?`<div class="wy37-feedback ${answer===x.correct?'is-correct':'is-wrong'}" role="status"><strong>${answer===x.correct?'إجابة صحيحة!':'اكتشف الإجابة الصحيحة'}</strong><p>${x.why}</p></div><button type="button" class="wy-v7-button wy37-next" data-wy37-qnext>${q===questions.length-1?'شاهد نتيجتك':'السؤال التالي'} ←</button>`:''}`);
  }
  function goLab(){if(typeof window.waei36Go==='function')window.waei36Go('screen-lab','plant-lab');else{window.switchMainScreen?.('screen-lab');window.waeiV14?.setLab('plant');}requestAnimationFrame(()=>$('wy14-lab-switch')?.scrollIntoView({block:'start',behavior:reduced()?'auto':'smooth'}));}
  function goQuiz(){if(typeof window.waei36Go==='function')window.waei36Go('screen-sayno','plants');else window.switchMainScreen?.('screen-sayno');requestAnimationFrame(()=>$('wy-plant-safety')?.scrollIntoView({block:'start',behavior:reduced()?'auto':'smooth'}));}
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.wy37Stage!==undefined){stage=Number(d.wy37Stage);visited.add(stage);lab();sound('reveal');}
    else if(d.wy37Next!==undefined){if(stage===3){stage=0;visited=new Set([0]);}else{stage++;visited.add(stage);}lab();sound(stage===3?'complete':'reveal');}
    else if(d.wy37Answer!==undefined&&answer<0&&q<questions.length){answer=Number(d.wy37Answer);if(answer===questions[q].correct)score++;quiz();sound(answer===questions[q].correct?'correct':'wrong');}
    else if(d.wy37Qnext!==undefined&&answer>=0){q++;answer=-1;quiz();if(q===questions.length)sound('complete');}
    else if(d.wy37Reset!==undefined){q=0;answer=-1;score=0;quiz();}
    else if(d.wy37Goquiz!==undefined)goQuiz();else if(d.wy37Golab!==undefined)goLab();
  });
  lab();quiz();
})();
