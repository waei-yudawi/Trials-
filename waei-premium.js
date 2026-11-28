/* WAEI YUDAWI V23.4 - additive premium interactions
 * Public-only preferences and effects. No CMS writes, auth changes, Supabase calls,
 * content edits, external audio assets, or changes to administrator permissions.
 */
(() => {
  'use strict';
  const GUARD = '__waeiPremiumUX23_2Installed';
  if (window[GUARD]) return;
  window[GUARD] = true;

  const QUIET_GAIN = 0.10;
  const AUDIBLE = new Set(['correct', 'wrong', 'heart', 'breath', 'complete', 'signature']);
  const HAPTIC = new Set(['correct', 'wrong', 'heart', 'complete']);
  const AUDIO_KEY = 'waei_audio_enabled_v1';
  const PROGRESS_KEY = 'waei_progress_v1';
  const $ = id => document.getElementById(id);
  const safeRead = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const safeWrite = (key, value) => { try { localStorage.setItem(key, value); return true; } catch (_) { return false; } };
  const safeJSON = (key, fallback) => {
    try { const value = JSON.parse(safeRead(key) || 'null'); return value && typeof value === 'object' && !Array.isArray(value) ? value : fallback; }
    catch (_) { return fallback; }
  };
  let soundEnabled = safeRead(AUDIO_KEY) === '1';
  let audioContext = null;
  let masterGain = null;
  let breathingTimer = 0;
  let recoverySliderStart = null;
  let storyCompleted = false;
  let recoveryCompleted = false;
  let clashCompleted = false;
  const lastSoundAt = new Map();
  let lastHapticAt = 0;
  let audioBusyUntil = 0;
  const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function progress() {
    const raw = safeJSON(PROGRESS_KEY, {});
    return {
      storyIndex: Number.isInteger(raw.storyIndex) && raw.storyIndex >= 0 ? raw.storyIndex : null,
      storyLabel: typeof raw.storyLabel === 'string' ? raw.storyLabel.slice(0, 120) : '',
      recoveryIndex: Number.isInteger(raw.recoveryIndex) && raw.recoveryIndex >= 0 ? raw.recoveryIndex : null,
      recoveryLabel: typeof raw.recoveryLabel === 'string' ? raw.recoveryLabel.slice(0, 120) : '',
      recoveryMode: raw.recoveryMode === 'recovery' ? 'recovery' : 'impact'
    };
  }
  function saveProgress(patch) {
    const next = { ...progress(), ...patch, version: 1, updatedAt: Date.now() };
    safeWrite(PROGRESS_KEY, JSON.stringify(next));
  }

  function getContext() {
    if (audioContext) return audioContext;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audioContext = new AudioCtor();
      masterGain = audioContext.createGain();
      masterGain.gain.value = soundEnabled ? QUIET_GAIN : 0;
      masterGain.connect(audioContext.destination);
      return audioContext;
    } catch (_) { audioContext = null; masterGain = null; return null; }
  }
  function tone(frequency, start, duration, level = 0.5, type = 'sine', endFrequency = frequency) {
    if (!audioContext || !masterGain) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const peak = Math.max(0.0001, Math.min(0.75, level * 0.22));
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(Math.max(30, frequency), start);
    if (endFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + Math.min(0.025, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain); gain.connect(masterGain);
    oscillator.start(start); oscillator.stop(start + duration + 0.025);
  }
  function filteredNoise(start, duration, level = 0.3, lowpass = 1000, highpass = 120) {
    if (!audioContext || !masterGain) return;
    const length = Math.max(1, Math.floor(audioContext.sampleRate * duration));
    const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * i / length), 1.45);
    const source = audioContext.createBufferSource();
    const low = audioContext.createBiquadFilter();
    const high = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    source.buffer = buffer;
    low.type = 'lowpass'; low.frequency.value = lowpass;
    high.type = 'highpass'; high.frequency.value = highpass;
    gain.gain.value = Math.max(0.0001, Math.min(0.18, level * 0.12));
    source.connect(low); low.connect(high); high.connect(gain); gain.connect(masterGain);
    source.start(start); source.stop(start + duration + 0.02);
  }
  async function play(kind) {
    if (!AUDIBLE.has(kind) || !soundEnabled || document.visibilityState === 'hidden') return;
    const now = (window.performance && performance.now) ? performance.now() : Date.now();
    const minimumGap = 500;
    if (now < audioBusyUntil || (lastSoundAt.has(kind) && now - lastSoundAt.get(kind) < minimumGap)) return;
    audioBusyUntil = now + ({heart: 1150, breath: 1700, signature: 650, complete: 650}[kind] || 350);
    lastSoundAt.set(kind, now);
    const context = getContext();
    if (!context) return;
    try {
      if (context.state === 'suspended') await context.resume();
      if (context.state !== 'running' || !masterGain || !soundEnabled) return;
      masterGain.gain.setTargetAtTime(QUIET_GAIN, context.currentTime, 0.018);
      const t = context.currentTime + 0.018;
      switch (kind) {
        case 'correct':
          [440, 659.25].forEach((f, i) => tone(f, t + i * 0.075, 0.16, 0.35, 'sine'));
          break;
        case 'wrong':
          tone(260, t, 0.15, 0.27, 'sine', 220);
          break;
        case 'soft':
          tone(440, t, 0.12, 0.24, 'sine', 392);
          break;
        case 'tap':
          tone(620, t, 0.055, 0.20, 'sine', 520);
          break;
        case 'transition':
          filteredNoise(t, 0.18, 0.28, 1450, 260);
          tone(392, t + 0.025, 0.17, 0.18, 'sine', 523.25);
          break;
        case 'discover':
          [587.33, 739.99, 880].forEach((f, i) => tone(f, t + i * 0.09, 0.25, 0.32, 'sine'));
          break;
        case 'heart':
          for (let i = 0; i < 2; i++) {
            const at = t + i * 0.72;
            tone(92, at, 0.13, 0.78, 'triangle', 72);
            tone(155, at + 0.015, 0.07, 0.18, 'sine', 118);
            tone(76, at + 0.17, 0.15, 0.60, 'triangle', 58);
          }
          break;
        case 'breath':
          filteredNoise(t, 0.72, 0.45, 850, 180);
          filteredNoise(t + 0.86, 0.78, 0.35, 650, 130);
          break;
        case 'labStart':
          tone(392, t, 0.17, 0.28, 'sine', 493.88);
          tone(587.33, t + 0.12, 0.20, 0.24, 'sine', 659.25);
          filteredNoise(t, 0.12, 0.15, 1300, 500);
          break;
        case 'complete':
          [392, 523.25, 659.25].forEach((f, i) => tone(f, t + i * 0.09, 0.20, 0.30, 'sine'));
          break;
        case 'signature':
          [440, 587.33, 783.99].forEach((f, i) => tone(f, t + i * 0.14, 0.32, 0.34, 'sine'));
          break;
      }
    } catch (_) { /* Audio is an optional enhancement; never interrupt the core interaction. */ }
  }
  function vibrate(kind) {
    if (!HAPTIC.has(kind) || document.visibilityState === 'hidden' || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
    const hapticNow = Date.now();
    if (hapticNow - lastHapticAt < 90) return false;
    lastHapticAt = hapticNow;
    const patterns = {
      correct: [14], wrong: [10, 48, 10], neutral: [8], heart: [18, 62, 18],
      transition: [7], simulation: [9], complete: [14, 42, 20]
    };
    try { return navigator.vibrate(patterns[kind] || [8]) === true; }
    catch (_) { return false; }
  }
  function updateAudioButton() {
    const button = $('wy-premium-audio-toggle');
    if (!button) return;
    button.setAttribute('aria-pressed', String(soundEnabled));
    button.setAttribute('aria-label', soundEnabled ? '\u0643\u062a\u0645 \u0627\u0644\u0635\u0648\u062a' : '\u062a\u0641\u0639\u064a\u0644 \u0627\u0644\u0635\u0648\u062a');
    button.title = soundEnabled ? '\u0643\u062a\u0645 \u0627\u0644\u0635\u0648\u062a' : '\u062a\u0641\u0639\u064a\u0644 \u0627\u0644\u0635\u0648\u062a';
    button.innerHTML = `<i class="fa-solid ${soundEnabled ? 'fa-volume-high' : 'fa-volume-xmark'}" aria-hidden="true"></i>`;
  }
  function toggleSound() {
    soundEnabled = !soundEnabled;
    safeWrite(AUDIO_KEY, soundEnabled ? '1' : '0');
    if (masterGain && audioContext) masterGain.gain.setTargetAtTime(soundEnabled ? QUIET_GAIN : 0, audioContext.currentTime, 0.012);
    updateAudioButton();
    if (soundEnabled) void play('tap');
  }
  let particleTimer = 0, lastBurst = 0;
  function celebrate(kind, anchor) {
    if (reducedMotion.matches || document.documentElement.classList.contains('wy8-no-motion') || document.visibilityState === 'hidden') return;
    const now = Date.now(); if (now - lastBurst < 300 && kind !== 'finish' && kind !== 'recovery') return; lastBurst = now;
    let layer = $('wy24-particles');
    if (!layer) { layer = document.createElement('div'); layer.id = 'wy24-particles'; layer.setAttribute('aria-hidden','true'); document.body.append(layer); }
    clearTimeout(particleTimer); layer.replaceChildren();
    const r = anchor?.getBoundingClientRect(), w = window.innerWidth, h = window.innerHeight;
    const x = Math.max(30, Math.min(w-30, r ? r.left+r.width/2 : w/2));
    const y = Math.max(65, Math.min(h-55, r ? r.top+r.height/2 : h*.55));
    const big = kind === 'finish' || kind === 'recovery';
    const n = kind === 'wrong' ? 12 : big ? 58 : 30;
    const colors = ['#2e8a55','#73bf89','#e2ae38','#f2d36a','#b52f43','#77b9d0'];
    for (let i=0;i<n;i++) {
      const node=document.createElement('span'); node.className='wy24-particle';
      const a=2*Math.PI*i/n + Math.random()*.35, d=(big?150:100)+Math.random()*Math.min(w*.39,190);
      const dx=Math.max(12-x,Math.min(w-12-x,Math.cos(a)*d));
      const dy=Math.max(20-y,Math.min(h-20-y,Math.sin(a)*d-(big?80:45)));
      node.style.left=x+'px';node.style.top=y+'px';node.style.setProperty('--dx',dx+'px');node.style.setProperty('--dy',dy+'px');node.style.setProperty('--rot',(Math.random()*560-280)+'deg');node.style.setProperty('--delay',(i%7)*23+'ms');
      if(kind==='wrong') node.textContent='❌';
      else if(i%4===0) node.textContent=kind==='recovery'?'💚':['🎉','✨','🎊','✓'][Math.floor(i/4)%4];
      else {node.classList.add('wy24-confetti');node.style.background=colors[i%colors.length];}
      node.style.fontSize=(kind==='wrong'?25+Math.random()*13:24+Math.random()*14)+'px';
      layer.append(node);
    }
    particleTimer=setTimeout(()=>layer.replaceChildren(),2000);
  }
  function hapticAndSound(kind, hapticKind = kind, anchor) {
    void play(kind); vibrate(hapticKind);
    if(kind==='correct'||kind==='wrong') celebrate(kind,anchor);
    if(kind==='complete'||kind==='signature') celebrate(anchor?.id==='wy-v7-recovery-title'?'recovery':'finish',anchor);
  }
  const seenCards = new Set(); let cardsCompleted = false, cardSignature = '';
  function refreshCards() {
    const grid=$('mythCardsGrid'); if(!grid)return;
    const cards=[...grid.querySelectorAll('.wy24-flip')]; if(!cards.length)return;
    const signature=JSON.stringify(cards.map(c=>c.textContent.trim()));
    if(signature!==cardSignature){cardSignature=signature;seenCards.clear();cardsCompleted=false;}
    let progress=$('wy24-myth-progress');
    if(!progress){progress=document.createElement('div');progress.id='wy24-myth-progress';progress.innerHTML='<div class="wy24-progress-label"><span>الحقائق المكتشفة</span><b aria-live="polite"></b></div><div class="wy24-track" role="progressbar" aria-label="الحقائق المكتشفة"><span></span></div><p class="wy24-done" hidden>أحسنت! اكتشفت جميع الحقائق. 🎉</p>';grid.before(progress);}
    progress.querySelector('b').textContent=seenCards.size+' / '+cards.length;
    const track=progress.querySelector('.wy24-track');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',cards.length);track.setAttribute('aria-valuenow',seenCards.size);track.firstElementChild.style.width=(100*seenCards.size/cards.length)+'%';
    progress.querySelector('.wy24-done').hidden=!cardsCompleted;
    return cards;
  }
  function flipCard(button){
    if(window.inlineTextEditMode)return;
    const cards=refreshCards();if(!cards)return;
    const open=button.classList.toggle('is-flipped');button.setAttribute('aria-pressed',String(open));
    button.querySelector('.wy24-front').setAttribute('aria-hidden',String(open));button.querySelector('.wy24-back').setAttribute('aria-hidden',String(!open));
    if(!open||seenCards.has(button.dataset.wy24Card))return;
    seenCards.add(button.dataset.wy24Card);vibrate('correct');
    if(seenCards.size===cards.length&&!cardsCompleted){cardsCompleted=true;setTimeout(()=>{if(button.isConnected&&button.getBoundingClientRect().width>0)hapticAndSound('signature','complete',button);},reducedMotion.matches?0:520);}
    refreshCards();
  }

  function wrapGlobal(name, after) {
    const original = window[name];
    if (typeof original !== 'function' || original.__wyPremium23_2) return;
    const wrapped = function (...args) {
      const before = {
        breathingDisabled: $('strawTestStartBtn')?.disabled === true,
        screen: document.querySelector('[id^="screen-"]:not(.hidden)')?.id || ''
      };
      const result = original.apply(this, args);
      try { after(args, result, before); } catch (_) { /* fail open */ }
      return result;
    };
    Object.defineProperty(wrapped, '__wyPremium23_2', { value: true });
    window[name] = wrapped;
  }
  function readScenarioChoice(scenarioIndex, choiceIndex) {
    try {
      if (typeof getLocal === 'function' && typeof KEY_SCENARIOS !== 'undefined' && typeof defaultPeerScenarios !== 'undefined') {
        return getLocal(KEY_SCENARIOS, defaultPeerScenarios)?.[Number(scenarioIndex)]?.choices?.[Number(choiceIndex)];
      }
    } catch (_) {}
    return null;
  }
  function installAnswerHooks() {
    wrapGlobal('choosePlantAnswer', args => {
      const correct = args[0] === 'no';
      hapticAndSound(correct ? 'correct' : 'wrong', correct ? 'correct' : 'wrong', $('wy-plant-feedback'));
    });
    wrapGlobal('selectScenarioChoice', args => {
      const choice = readScenarioChoice(args[0], args[1]);
      if (!choice) return;
      if (choice.score === 'good') hapticAndSound('correct','correct',$('scenarioFeedbackBox'));
      else if (choice.score === 'neutral') hapticAndSound('soft', 'neutral');
      else hapticAndSound('wrong','wrong',$('scenarioFeedbackBox'));
    });
    wrapGlobal('submitClashDecision', args => {
      let choice = null;
      try {
        if (typeof getLocal === 'function' && typeof KEY_SCENARIOS !== 'undefined' && typeof defaultPeerScenarios !== 'undefined') {
          const rows = getLocal(KEY_SCENARIOS, defaultPeerScenarios);
          const currentIndex = typeof clashCurrentIndex !== 'undefined' ? clashCurrentIndex : 0;
          choice = rows?.[Number(currentIndex) || 0]?.choices?.[Number(args[0])];
        }
      } catch (_) {}
      if (!choice) return;
      const delta = typeof choice.deltaPurity === 'number' ? choice.deltaPurity : choice.score === 'good' ? 0 : choice.score === 'neutral' ? -15 : -40;
      if (delta === 0) hapticAndSound('correct','correct',$('clashArenaPlayBox'));
      else if (delta <= -30) hapticAndSound('wrong','wrong',$('clashArenaPlayBox'));
      else hapticAndSound('soft', 'neutral');
    });
    wrapGlobal('startStrawBreathingTest', (_args, _result, before) => {
      if (before.breathingDisabled) return;
      clearTimeout(breathingTimer);
      hapticAndSound('breath', 'simulation');
      breathingTimer = window.setTimeout(() => {
        const title = $('strawTestStatusTitle')?.textContent || '';
        if (title.includes('\u0627\u0646\u062a\u0647\u062a \u0627\u0644\u0645\u062d\u0627\u0643\u0627\u0629')) hapticAndSound('complete');
      }, 10350);
    });
    wrapGlobal('renderClashArenaCurrentRound', () => {
      const playBox = $('clashArenaPlayBox'), resultBox = $('clashResultCelebrationBox');
      if (playBox && resultBox && playBox.classList.contains('hidden') && !resultBox.classList.contains('hidden') && !clashCompleted) {
        clashCompleted = true;
        hapticAndSound('complete');
      }
    });
    wrapGlobal('resetClashArenaQuiz', () => { clashCompleted = false; });
  }

  function parseCount(id) {
    const match = String($(id)?.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
    return match ? { current: Number(match[1]), total: Number(match[2]) } : null;
  }
  function inlineIndex(button, method) {
    const value = button?.getAttribute('onclick') || '';
    const match = value.match(new RegExp('\\.' + method + '\\((\\d+)\\)'));
    return match ? Number(match[1]) : null;
  }
  function activeStepIndex(container) {
    if (!container) return null;
    const active = container.querySelector('.is-active[onclick], [aria-pressed="true"][onclick]');
    return inlineIndex(active, 'storySet') ?? inlineIndex(active, 'recoverySet') ?? inlineIndex(active, 'chatScene');
  }
  function animateText(ids) {
    if (reducedMotion.matches || document.documentElement.classList.contains('wy8-no-motion')) return;
    ids.forEach(id => {
      const element = $(id);
      if (!element) return;
      element.classList.remove('wy-premium-enter');
      void element.offsetWidth;
      element.classList.add('wy-premium-enter');
    });
  }
  function saveStoryPosition() {
    const container = $('wy-v7-story-steps');
    const active = container?.querySelector('.wy-v7-step.is-active[onclick]');
    const index = inlineIndex(active, 'storySet');
    if (index === null || !active) return null;
    const label = active.textContent.trim().slice(0, 120);
    saveProgress({ storyIndex: index, storyLabel: label });
    return { index, label };
  }
  function restoreStoryPosition() {
    const saved = progress();
    if (saved.storyIndex === null || !window.waeiV7?.storySet) return;
    const steps = Array.from($('wy-v7-story-steps')?.querySelectorAll('.wy-v7-step[onclick]') || []);
    if (!steps.length) return;
    let target = saved.storyLabel ? steps.find(button => button.textContent.trim() === saved.storyLabel) : null;
    if (!target && !saved.storyLabel) target = steps.find(button => inlineIndex(button, 'storySet') === saved.storyIndex);
    const index = inlineIndex(target, 'storySet');
    if (index !== null) window.waeiV7.storySet(index);
  }
  function saveRecoveryPosition() {
    const container = $('wy-v7-recovery-phases');
    const active = container?.querySelector('.wy-v7-step.is-active[onclick]');
    const index = inlineIndex(active, 'recoverySet');
    if (index === null || !active) return null;
    const label = active.textContent.trim().slice(0, 120);
    saveProgress({ recoveryIndex: index, recoveryLabel: label });
    return { index, label };
  }
  function restoreRecoveryPosition() {
    const saved = progress();
    if (saved.recoveryMode !== 'recovery') return;
    const steps = Array.from($('wy-v7-recovery-phases')?.querySelectorAll('.wy-v7-step[onclick]') || []);
    if (!steps.length) return;
    const target = saved.recoveryLabel ? steps.find(button => button.textContent.trim() === saved.recoveryLabel) : steps.find(button => inlineIndex(button, 'recoverySet') === saved.recoveryIndex);
    const index = inlineIndex(target, 'recoverySet');
    if (index === null) return;
    window.waeiV8?.atlasMode('recovery');
    window.waeiV7?.recoverySet(index);
  }
  function changedCount(before, after) { return !!before && !!after && before.current !== after.current; }
  function onStoryNavigation(target) {
    const before = parseCount('wy-v7-story-count');
    queueMicrotask(() => {
      const after = parseCount('wy-v7-story-count');
      if (!changedCount(before, after)) return;
      const completing = after.current === after.total && before.current < before.total && !storyCompleted;
      if (completing) {
        void play('transition');
        storyCompleted = true;
        hapticAndSound('signature', 'complete');
      } else {
        hapticAndSound('transition');
      }
      animateText(['wy-v7-story-title', 'wy-v7-story-speech', 'wy-v7-story-text', 'wy-v7-story-extra']);
      saveStoryPosition();
      if (!completing && after.current === 1 && before.current === before.total) {
        storyCompleted = false;
      }
    });
  }
  function onRecoveryNavigation() {
    const before = parseCount('wy-v7-recovery-count');
    queueMicrotask(() => {
      const after = parseCount('wy-v7-recovery-count');
      if (!changedCount(before, after)) return;
      const completing = after.current === after.total && before.current < before.total && !recoveryCompleted;
      if (completing) {
        void play('transition');
        recoveryCompleted = true;
        hapticAndSound('signature', 'complete', $('wy-v7-recovery-title'));
      } else {
        hapticAndSound('transition');
      }
      animateText(['wy-v7-recovery-tag', 'wy-v7-recovery-title', 'wy-v7-recovery-detail']);
      saveRecoveryPosition();
      if (!completing && after.current === 1 && before.current === before.total) {
        recoveryCompleted = false;
      }
    });
  }
  function installSwitchHook() {
    wrapGlobal('switchMainScreen', (args, _result, before) => {
      const next = String(args[0] || '');
      if (next && next !== before.screen) hapticAndSound('transition');
      if (next === 'screen-sayno') requestAnimationFrame(restoreStoryPosition);
      if (next === 'screen-anatomy') requestAnimationFrame(restoreRecoveryPosition);
    });
  }

  function organKind(target) {
    if (!target) return '';
    const id = target.dataset.wyOrganId || target.dataset.wyOrganPillId || target.dataset.point || '';
    const label = (target.getAttribute('aria-label') || target.textContent || '').trim();
    if (id === 'org-3' || id === 'heart' || label.includes('\u0627\u0644\u0642\u0644\u0628')) return 'heart';
    if (id === 'org-2' || id === 'lungs' || label.includes('\u0627\u0644\u0631\u0626\u062a\u0627\u0646')) return 'lungs';
    return 'organ';
  }
  function pulseHeart(target) {
    if (target) {
      target.classList.remove('wy-premium-heart-pulse');
      void target.offsetWidth;
      target.classList.add('wy-premium-heart-pulse');
      window.setTimeout(() => target.classList.remove('wy-premium-heart-pulse'), 1400);
    }
    hapticAndSound('heart');
  }
  function onDocumentClick(event) {
    const target = event.target?.closest?.('button,summary,[role="button"]');
    if (!target || target.id === 'wy-premium-audio-toggle') return;
    if(target.matches('.wy24-flip')) {flipCard(target);return;}

    if (target.matches('#wy-v7-story-next, #wy-v7-story-prev, #wy-v7-story-steps .wy-v7-step')) {
      onStoryNavigation(target); return;
    }
    if (target.matches('#wy-v7-recovery-next, #wy-v7-recovery-prev, #wy-v7-recovery-phases .wy-v7-step')) {
      onRecoveryNavigation(); return;
    }
    if (target.matches('#wy-v7-chat-scenes .wy-v7-step')) {
      const before = $('wy-v7-chat-scenes')?.querySelector('.is-active')?.textContent.trim() || '';
      queueMicrotask(() => {
        const after = $('wy-v7-chat-scenes')?.querySelector('.is-active')?.textContent.trim() || '';
        if (before && after && before !== after) { hapticAndSound('transition'); animateText(['wy-v7-chat-bubbles', 'wy-v7-chat-choices']); }
      });
      return;
    }
    if (target.matches('#wy-v7-chat-choices .wy-v7-choice')) { hapticAndSound('tap', 'neutral'); return; }

    if (target.matches('#wy-v7-recovery-organs button, #anatomyHotspotsContainer .wy-anatomy-hotspot, #anatomyOrgansPillButtons .wy-organ-pill, #wy9-atlas-stage .wy9-hotspot')) {
      const kind = organKind(target);
      if (kind === 'heart') pulseHeart(target);
      else if (kind === 'lungs') void play('breath');
      else void play('discover');
      return;
    }

    if (target.matches('#wy11-show-recovery')) { saveProgress({ recoveryMode: 'recovery' }); hapticAndSound('transition'); return; }
    if (target.matches('#wy11-show-impact')) { saveProgress({ recoveryMode: 'impact' }); hapticAndSound('transition'); return; }
    if (target.matches('#wy11-recovery-slider')) return;

    if (target.matches('#wy8-lab-tabs [data-action="lab"]')) {
      const before = $('wy8-lab-tabs')?.querySelector('[aria-selected="true"]')?.dataset.key || '';
      queueMicrotask(() => {
        const after = $('wy8-lab-tabs')?.querySelector('[aria-selected="true"]')?.dataset.key || '';
        if (before !== after) { hapticAndSound('transition'); animateText(['wy8-lab-stage', 'wy8-lab-controls']); }
      });
      return;
    }
    if (target.matches('#wy8-lab-controls [data-action="run"]')) {
      const wasPlaying = $('wy8-lab-stage')?.classList.contains('is-playing') || false;
      queueMicrotask(() => {
        const isPlaying = $('wy8-lab-stage')?.classList.contains('is-playing') || false;
        if (wasPlaying !== isPlaying) {
          if (isPlaying) hapticAndSound('labStart', 'simulation');
          else hapticAndSound('complete');
          animateText(['wy8-lab-controls']);
        }
      });
      return;
    }
    if (target.matches('#wy8-lab-controls [data-action="material"], #wy8-lab-controls [data-action="aero"], .wy-v7-fact-button, #mythCardsGrid .wy-pdf-myth-reveal summary, #wy-plant-feedback .wy-pdf-card summary')) {
      void play('discover'); return;
    }
    if (target.matches('#wy14-lab-switch [data-wy14-lab]')) {
      const before = target.getAttribute('aria-pressed');
      queueMicrotask(() => { if (target.getAttribute('aria-pressed') !== before) hapticAndSound('transition'); });
      return;
    }
    if (target.matches('#wy14-classic [data-wy14-burn]')) {
      const wasBurning = target.closest('.wy14-sim')?.classList.contains('is-burning') || false;
      if (wasBurning) hapticAndSound('complete');
      else hapticAndSound('labStart', 'simulation');
      animateText(['wy14-classic']);
      return;
    }
    if (target.matches('#wy14-classic [data-wy14-chem]')) { void play('discover'); return; }
    if (target.matches('#strawTestStartBtn')) return; // The guarded function wrapper owns this simulation's sound and finish event.
  }
  function onSliderInput(event) {
    if (event.target?.id === 'wy11-recovery-slider' && recoverySliderStart === null) recoverySliderStart = parseCount('wy-v7-recovery-count');
  }
  function onSliderChange(event) {
    if (event.target?.id !== 'wy11-recovery-slider') return;
    const before = recoverySliderStart;
    recoverySliderStart = null;
    queueMicrotask(() => {
      const after = parseCount('wy-v7-recovery-count');
      if (!changedCount(before, after)) return;
      const completing = after.current === after.total && before.current < before.total && !recoveryCompleted;
      if (completing) {
        void play('transition');
        recoveryCompleted = true;
        hapticAndSound('signature', 'complete', $('wy-v7-recovery-title'));
      } else {
        hapticAndSound('transition');
      }
      animateText(['wy-v7-recovery-tag', 'wy-v7-recovery-title', 'wy-v7-recovery-detail']);
      saveRecoveryPosition();
      if (!completing && after.current === 1 && before.current === before.total) {
        recoveryCompleted = false;
      }
    });
  }

  function installAudioButton() {
    const button = $('wy-premium-audio-toggle');
    if (!button || button.dataset.wyPremiumBound === 'true') return;
    button.dataset.wyPremiumBound = 'true';
    button.addEventListener('click', toggleSound);
    updateAudioButton();
  }
  function install() {
    installAudioButton();
    refreshCards();
    const grid=$('mythCardsGrid'); if(grid)new MutationObserver(refreshCards).observe(grid,{childList:true});
    installAnswerHooks();
    installSwitchHook();
    document.addEventListener('click', onDocumentClick, true);
    document.addEventListener('input', onSliderInput, true);
    document.addEventListener('change', onSliderChange, true);
    window.addEventListener('storage', event => {
      if (event.key === AUDIO_KEY) { soundEnabled = event.newValue === '1'; updateAudioButton(); }
    });
    // Restore only the last public learning position when the visitor reopens that section.
    // This is local to this browser and never sent to the CMS or Supabase.
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.setTimeout(install, 0), { once: true });
  } else {
    window.setTimeout(install, 0);
  }
})();
