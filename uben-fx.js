/* UBEN Link FX: interactive 3D tilt, hero scene, ripples, page transitions. Presentation only, never touches app logic. */
(function(){
'use strict';
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches,raf=window.requestAnimationFrame,$=function(s,r){return(r||document).querySelector(s)};
var TS='.tile,.svc-card,.lp-card',cur=null,pe=null,busy=0;
function reset(t){if(!t)return;t.classList.remove('uf-live');['--tx','--ty','--go'].forEach(function(k){t.style.removeProperty(k)});if(cur===t)cur=null}
function aim(e){var t=e.target.closest&&e.target.closest(TS);if(cur&&cur!==t)reset(cur);if(!t||RM)return;cur=t;pe=e;if(busy)return;busy=1;raf(function(){busy=0;if(!cur)return;var r=cur.getBoundingClientRect(),x=(pe.clientX-r.left)/r.width,y=(pe.clientY-r.top)/r.height,m=r.width>380?5:9;
 cur.classList.add('uf-live');cur.style.setProperty('--tx',((.5-y)*2*m).toFixed(2)+'deg');cur.style.setProperty('--ty',((x-.5)*2*m).toFixed(2)+'deg');cur.style.setProperty('--gx',(x*100)+'%');cur.style.setProperty('--gy',(y*100)+'%');cur.style.setProperty('--go',1)})}
document.addEventListener('pointermove',function(e){aim(e);var b=e.pointerType==='mouse'&&e.target.closest&&e.target.closest('.lp-btn');if(b&&!RM){var r=b.getBoundingClientRect();b.style.setProperty('--mgx',((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px');b.style.setProperty('--mgy',((e.clientY-r.top-r.height/2)*.28).toFixed(1)+'px')}},{passive:true});
document.addEventListener('pointerdown',aim,{passive:true});
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){reset(cur)},{passive:true})});
document.addEventListener('pointerout',function(e){if(cur&&!cur.contains(e.relatedTarget))reset(cur);var b=e.target.closest&&e.target.closest('.lp-btn');if(b){b.style.removeProperty('--mgx');b.style.removeProperty('--mgy')}},{passive:true});
/* ripple + tiny haptic */
document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('.btn,.btn-ghost,.lp-btn,.lp-btn-line,.chip,.navitem,.tab');if(!b)return;
 if(getComputedStyle(b).position==='static')b.style.position='relative';b.classList.add('uf-r');var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,s=document.createElement('span');
 s.className='uf-rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';b.appendChild(s);setTimeout(function(){s.remove()},650);
 if(navigator.vibrate&&e.pointerType==='touch')try{navigator.vibrate(6)}catch(_){}},{passive:true});
/* scroll progress */
var bar=document.createElement('div');bar.id='ufBar';document.body.appendChild(bar);var sb=0;
addEventListener('scroll',function(){if(sb)return;sb=1;raf(function(){sb=0;var h=document.documentElement.scrollHeight-innerHeight;bar.style.setProperty('--p',h>0?Math.min(1,scrollY/h):0)})},{passive:true});
/* landing: 3D scene, parallax, glare, marquee */
function cube(c,s,l,t,k,tt){return'<div class="uf-obj" style="left:'+l+';top:'+t+';--k:'+k+'"><div class="uf-cube" style="--s:'+s+'px;--c:'+c+';--t:'+tt+'s"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>'}
function landing(){var root=$('.lp-root'),h=$('.lp-hero');if(!root||!h||h.__fx)return;h.__fx=1;
 var cats=$('.lp-cats');if(cats&&!RM&&!cats.__m){cats.__m=1;var c=cats.innerHTML;cats.innerHTML='<div class="uf-track">'+c+'</div><div class="uf-track" aria-hidden="true">'+c+'</div>'}
 if(RM)return;
 var sc=document.createElement('div');sc.className='uf-scene';sc.setAttribute('aria-hidden','true');
 sc.innerHTML=cube('rgb(var(--ac))',74,'1%','24%',-26,26)+cube('rgb(var(--ac2))',48,'88%','10%',34,20)+cube('var(--u-paper)',36,'13%','72%',20,30)+cube('rgb(var(--ac2)/.85)',30,'82%','68%',-18,24)+'<div class="uf-obj" style="left:50%;top:64%;--k:8"><div class="uf-ring" style="--s:560px;margin:-280px 0 0 -280px"></div></div>';
 h.insertBefore(sc,h.firstChild);
 var a=$('#heroPhoto');if(a&&!$('.uf-glare',a)){var g=document.createElement('i');g.className='uf-glare';a.appendChild(g)}
 var pend=0,mx=0,my=0;function put(x,y){mx=x;my=y;if(pend)return;pend=1;raf(function(){pend=0;root.style.setProperty('--mx',mx.toFixed(3));root.style.setProperty('--my',my.toFixed(3));if(a){a.style.setProperty('--tx',(-my*9).toFixed(2)+'deg');a.style.setProperty('--ty',(mx*12).toFixed(2)+'deg')}})}
 root.addEventListener('pointermove',function(e){put((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.5)*2)},{passive:true});
 root.addEventListener('pointerleave',function(){put(0,0)},{passive:true});
 if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission!=='function')addEventListener('deviceorientation',function(e){if(e.gamma==null||e.beta==null)return;put(Math.max(-1,Math.min(1,e.gamma/25)),Math.max(-1,Math.min(1,(e.beta-45)/25)))},{passive:true})}
/* page change: staggered 3D rise, only after real navigation */
var nav=Date.now(),first=1;
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-go],[data-nav]'))nav=Date.now()},true);
function views(){var v=$('#view');if(!v||RM||v.__fx)return;v.__fx=1;
 new MutationObserver(function(){v.setAttribute('data-page',(location.hash.split('/')[1]||'dashboard'));if(!first&&Date.now()-nav>2500)return;first=0;var root=v.firstElementChild,box=root&&root.children.length>1?root:v;
  for(var i=0;i<box.children.length&&i<14;i++)box.children[i].style.setProperty('--i',i);box.classList.remove('uf-in');void box.offsetWidth;box.classList.add('uf-in');setTimeout(function(){box.classList.remove('uf-in')},1500)}).observe(v,{childList:true})}
function init(){landing();views()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* ===== Landing v4: chat demo that plays when visible, word reveals, spotlight, scroll motion ===== */
(function(){
'use strict';
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(id){return document.getElementById(id)};

var CONVOS=[
 {cat:'Fashion & Tailoring',icon:'fa-user-tie',col:'#E8A93A',name:'Tailoring studio',tag:'Verified · 0.4 km away',ai:'Ask for a photo first',aiNote:'Blazer alteration · ready Friday',
  msgs:[['me','Can you take in a school blazer by Friday?'],['them','Yes. Send a photo and I will give you a price.'],['me','Sent. The left sleeve is too long as well.'],['them','Noted. Ready Friday, and I can drop it at the Ekosodin gate.']],
  q:['₦6,000','Ready Friday','Quote from Tailoring studio']},
 {cat:'Phone & Laptop Repair',icon:'fa-laptop',col:'#B4532A',name:'Repair Hub',tag:'Verified · 1.1 km away',ai:'Check the fan before the paste',aiNote:'Laptop overheating · same day',
  msgs:[['me','My laptop keeps overheating. Can you look at it?'],['them','Sure. Bring it in, or send the model and I will check the fan first.'],['me','It is a 2019 model and the fan is loud.'],['them','That is usually dust. A clean and fresh paste should fix it.']],
  q:['₦8,500','Same day','Quote from Repair Hub']},
 {cat:'Hair & Beauty',icon:'fa-scissors',col:'#F4EFE6',name:'Glow Studio',tag:'Verified · 0.6 km away',ai:'Confirm length and deposit',aiNote:'Box braids, medium · Saturday morning',
  msgs:[['me','Can I book box braids for Saturday morning?'],['them','Yes. Small or medium? Medium usually takes about five hours.'],['me','Medium, and I want it done before 2pm.'],['them','I have a 9am slot. A small deposit confirms it.']],
  q:['₦12,000','Saturday, 9am','Quote from Glow Studio']},
 {cat:'Food & Catering',icon:'fa-utensils',col:'#E8A93A',name:'Campus Kitchen',tag:'Verified · 0.8 km away',ai:'Confirm headcount and delivery time',aiNote:'Birthday plates · 20 guests · Saturday',
  msgs:[['me','Do you do small plates for a birthday on Saturday?'],['them','Yes, for about 20 people. What would you like on the menu?'],['me','Jollof, chicken and puff puff.'],['them','Good choice. I can deliver to the hostel by 4pm.']],
  q:['₦45,000','Saturday, 4pm','Quote from Campus Kitchen']},
 {cat:'Tutoring',icon:'fa-graduation-cap',col:'#B4532A',name:'Ada Tutors',tag:'Verified · Online and on campus',ai:'Suggest a practice test first',aiNote:'Statistics prep · 3 sessions',
  msgs:[['me','Can you help me prepare for my stats exam next week?'],['them','Yes. How many sessions do you need, and which topics?'],['me','Three sessions. Probability and regression.'],['them','That works. I have space on Tuesday and Thursday evenings.']],
  q:['₦5,000','Per session','Quote from Ada Tutors']},
 {cat:'Photography',icon:'fa-camera',col:'#F4EFE6',name:'Frame Campus',tag:'Verified · 0.9 km away',ai:'Pick a location and time',aiNote:'Graduation portraits · outdoors',
  msgs:[['me','Can you shoot my graduation portraits on Thursday?'],['them','Yes. Do you want outdoor shots near the Faculty of Arts?'],['me','Outdoor, about 30 minutes.'],['them','Good. You will get three edited photos the same day.']],
  q:['₦15,000','Thursday, 10am','Quote from Frame Campus']},
 {cat:'Printing',icon:'fa-print',col:'#E8A93A',name:'Quick Print',tag:'Verified · 0.3 km away',ai:'Confirm page count and binding',aiNote:'Project report · 200 copies · spiral',
  msgs:[['me','I need 200 copies of my project report, spiral bound.'],['them','We can do that. Black and white, or colour?'],['me','Black and white, A4, double sided.'],['them','Ready by 3pm today. You can collect it at the gate.']],
  q:['₦9,500','Today, 3pm','Quote from Quick Print']},
 {cat:'Cleaning',icon:'fa-broom',col:'#B4532A',name:'Fresh Room',tag:'Verified · 1.4 km away',ai:'Ask about cleaning supplies',aiNote:'Deep clean · single room · Friday',
  msgs:[['me','Can you clean my room before the end of semester inspection?'],['them','Yes. Is it a single or shared room?'],['me','Single room, one bed and a small desk.'],['them','I can come on Friday morning. The deep clean includes the fan and windows.']],
  q:['₦8,000','Friday, 8am','Quote from Fresh Room']}
];


/* ---- word reveal on section headings ---- */
if(!RM){
  document.querySelectorAll('.hm-h2').forEach(function(h){
    if(h.__w) return; h.__w=1;
    var words=h.textContent.trim().split(/\s+/);
    h.innerHTML=words.map(function(w,i){return '<span class="hw" style="--i:'+i+'">'+w+'</span>'}).join(' ');
  });
}
var heads=document.querySelectorAll('.hm-h2');
if('IntersectionObserver' in window){
  var ho=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('hm-in');ho.unobserve(e.target)}})},{threshold:.35});
  heads.forEach(function(h){ho.observe(h)});
} else heads.forEach(function(h){h.classList.add('hm-in')});

/* ---- card spotlight follows the cursor ---- */
if(!RM) document.addEventListener('pointermove',function(e){
  var t=e.target.closest&&e.target.closest('.hm-tile');
  if(!t) return;
  var r=t.getBoundingClientRect();
  t.style.setProperty('--gx',(e.clientX-r.left)+'px');
  t.style.setProperty('--gy',(e.clientY-r.top)+'px');
},{passive:true});

/* ---- scroll: nav shadow and gentle parallax on the hero ---- */
var nav=document.querySelector('.hm-nav'), tick=0;
addEventListener('scroll',function(){
  if(tick) return; tick=1;
  requestAnimationFrame(function(){
    tick=0;
    var y=Math.min(scrollY,800);
    if(nav) nav.classList.toggle('hm-scrolled',scrollY>12);
    if(RM) return;
    var t=document.querySelector('.hm-hero-text');
    if(t) t.style.setProperty('--py',(y*.08).toFixed(1));
  });
},{passive:true});

/* ---- chat demo: plays when on screen. Visitors can also take part: accept, counter offer, ask a question, send a photo or type their own message ---- */
var demo=$('hmDemo'), thread=$('hmThread');
if(demo&&thread){
  var bag=[],last=-1,running=false,timers=[],cur=null,live=false;
  var shown=0,noteShown=false,quoteShown=false,curPrice=0,msgCount=0;
  function pick(){
    if(!bag.length){
      bag=CONVOS.map(function(_,i){return i});
      for(var i=bag.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var k=bag[i];bag[i]=bag[j];bag[j]=k}
      if(bag.length>1&&bag[0]===last){bag.push(bag.shift())}
    }
    last=bag.shift();
    return CONVOS[last];
  }
  function later(ms,f){timers.push(setTimeout(f,ms))}
  function pause(){ timers.forEach(clearTimeout); timers=[]; }
  function toEnd(){ if(live) thread.scrollTop=thread.scrollHeight; }
  function money(n){ return '\u20A6'+String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,','); }
  function round500(n){ return Math.max(500,Math.round(n/500)*500); }
  function priceOf(q){ return parseInt(String(q[0]).replace(/\D/g,''),10)||0; }
  function bubble(who,text,cls){
    var d=document.createElement('div');
    d.className='hm-msg '+(who==='me'?'me':'them')+(cls?' '+cls:'');
    d.textContent=text;
    thread.appendChild(d); toEnd(); return d;
  }
  function photoBubble(){
    var d=document.createElement('div');
    d.className='hm-msg me hm-photo';
    d.innerHTML='<span class="hm-img"><i class="fa-solid fa-image"></i></span><small>Photo sent</small>';
    thread.appendChild(d); toEnd();
  }
  function typing(){
    var d=document.createElement('div');
    d.className='hm-msg them typing';d.id='hmTyping';
    d.innerHTML='<i></i><i></i><i></i>';
    thread.appendChild(d); toEnd();
  }
  function untyping(){var d=$('hmTyping');if(d)d.remove()}
  function retireQuotes(){
    thread.querySelectorAll('.hm-quote').forEach(function(q){
      var a=q.querySelector('.hm-qa'); if(a) a.remove();
      q.classList.add('hm-old');
    });
  }
  function quote(q,keepOld){
    if(!keepOld) retireQuotes();
    curPrice=priceOf(q);
    var d=document.createElement('div');d.className='hm-quote';
    var s=document.createElement('small');s.textContent=q[2];
    var b=document.createElement('b');b.textContent=q[0];
    var m=document.createElement('span');m.textContent=q[1];
    d.appendChild(s);d.appendChild(b);d.appendChild(m);
    var row=document.createElement('div');row.className='hm-qa';
    var a=document.createElement('button');a.type='button';a.className='hm-acc';a.textContent='Accept';
    var c=document.createElement('button');c.type='button';c.className='hm-alt';c.setAttribute('data-act','counter');c.textContent='Counter offer';
    var k=document.createElement('button');k.type='button';k.className='hm-alt';k.setAttribute('data-act','ask');k.textContent='Ask';
    row.appendChild(a);row.appendChild(c);row.appendChild(k);d.appendChild(row);
    thread.appendChild(d); quoteShown=true; toEnd();
  }
  function aiNote(text){
    var d=document.createElement('div');d.className='hm-ai-note';
    d.innerHTML='<i class="fa-solid fa-wand-magic-sparkles"></i>';
    var s=document.createElement('span');s.textContent='AI summary: '+text;
    d.appendChild(s);thread.appendChild(d); noteShown=true; toEnd();
  }
  var hovering=false;
  demo.addEventListener('pointerenter',function(){hovering=true});
  demo.addEventListener('pointerleave',function(){hovering=false});
  /* keep the finished conversation on screen long enough to read; wait while someone is reading or choosing */
  function holdEnd(){
    if(live) return;
    if(hovering||thread.querySelector('.hm-pick')){ later(1000,holdEnd); return; }
    later(9000,function(){ if(live) return; if(hovering){ later(1000,holdEnd); return; } thread.classList.add('hm-out'); later(700,run); });
  }

  /* ----- the phone gets a message box, quick questions and a reset button ----- */
  var phone=demo.querySelector('.hm-phone');
  var chipsEl=document.createElement('div');chipsEl.className='hm-chips';
  ['Is it negotiable?','Can you deliver?','Can I see past work?','When can you start?','Is it safe to pay?'].forEach(function(t){
    var b=document.createElement('button');b.type='button';b.textContent=t;chipsEl.appendChild(b);
  });
  var comp=document.createElement('form');comp.className='hm-comp';comp.setAttribute('autocomplete','off');
  comp.innerHTML='<button type="button" class="hm-ph" aria-label="Send a photo"><i class="fa-solid fa-image"></i></button>'+
    '<input class="hm-in" type="text" maxlength="140" placeholder="Type a message" aria-label="Type a message">'+
    '<button type="submit" class="hm-send" aria-label="Send"><i class="fa-solid fa-paper-plane"></i></button>';
  phone.appendChild(chipsEl);phone.appendChild(comp);
  var input=comp.querySelector('.hm-in');
  var head=phone.querySelector('.hm-phone-head');
  var resetBtn=document.createElement('button');resetBtn.type='button';resetBtn.className='hm-reset hide';
  resetBtn.setAttribute('aria-label','Start a new demo chat');resetBtn.title='New demo chat';
  resetBtn.innerHTML='<i class="fa-solid fa-rotate"></i>';
  head.appendChild(resetBtn);

  /* once someone joins in: stop the auto-play, show the rest of the chat straight away, let them drive */
  function goLive(){
    if(live) return;
    live=true; pause(); untyping();
    thread.classList.remove('hm-out'); thread.classList.add('hm-live');
    resetBtn.classList.remove('hide');
    if(cur){
      for(var i=shown;i<cur.msgs.length;i++) bubble(cur.msgs[i][0],cur.msgs[i][1]);
      shown=cur.msgs.length;
      if(!noteShown) aiNote(cur.aiNote);
      if(!quoteShown) quote(cur.q);
    }
    toEnd();
  }
  function reply(text,delay,then){
    pause2=true; typing();
    setTimeout(function(){ untyping(); if(!live) return; bubble('them',text); if(then) then(); },delay||1100);
  }
  var pause2=false;
  function counterTo(n){
    if(msgCount>40) return;
    var base=curPrice||priceOf(cur.q), ratio=n/base;
    bubble('me','Can you do '+money(n)+'?'); msgCount++;
    var hold=cur.q[1], who=cur.name;
    if(ratio>=1){ reply('Thank you. The quote stays at '+money(base)+'.',900); return; }
    if(ratio>=.9){ reply('Yes, '+money(n)+' works for me.',1100,function(){ quote([money(n),hold,'Updated quote from '+who]); }); return; }
    var y=ratio>=.8 ? round500((n+base)/2) : round500(base*.85);
    var lead=ratio>=.8 ? 'That is a little low. I can do ' : 'That is too low for the work. The lowest I can do is ';
    reply(lead+money(y)+'.',1200,function(){ quote([money(y),hold,'Updated quote from '+who]); });
  }
  function answer(text){
    var t=text.toLowerCase();
    var num=t.match(/(\d[\d,]{2,})/);
    if(num && /do|pay|offer|price|\u20A6|naira|n\s?\d|for|take/.test(t)){ counterTo(parseInt(num[1].replace(/,/g,''),10)); return; }
    var base=curPrice||priceOf(cur.q);
    var r;
    if(/negotiab|discount|cheaper|lower|less|reduce|bargain/.test(t)) r='I can come down a little if you confirm today. Tap Counter offer and name your price.';
    else if(/how much|price|cost|quote/.test(t)) r='The quote is '+money(base)+'. Prices are agreed in the app before any work starts.';
    else if(/deliver|bring|hostel|pick ?up|collect/.test(t)) r='Yes, I can deliver around campus, or you can pick up. You choose after you accept.';
    else if(/photo|picture|work|sample|portfolio|past|review/.test(t)) r='My past work and reviews are on my profile. Real students leave them, with photos.';
    else if(/when|time|start|today|tomorrow|ready|how long/.test(t)) r='I can do it as quoted: '+cur.q[1]+'. We can change it in chat if you need another time.';
    else if(/safe|trust|scam|verified|real|legit/.test(t)) r='Providers are checked before they get the verified tick, and the price is agreed in the app first.';
    else if(/pay|payment|transfer|cash/.test(t)) r='Payment is agreed directly with me. The app never takes payment for services.';
    else if(/^(hi|hello|hey|good)/.test(t)) r='Hello! How can I help you today?';
    else if(/thank/.test(t)) r='You are welcome!';
    else r='Thanks. Let me check that and confirm shortly. You can also tap Accept to book.';
    reply(r,1100);
  }
  function send(text){
    text=(text||'').trim(); if(!text||msgCount>40) return;
    goLive(); bubble('me',text); msgCount++; answer(text);
  }
  comp.addEventListener('submit',function(e){e.preventDefault();var v=input.value;input.value='';send(v)});
  chipsEl.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(b)send(b.textContent)});
  comp.querySelector('.hm-ph').addEventListener('click',function(){
    goLive(); photoBubble(); msgCount++;
    reply('Thanks, I can see it. That helps me give you an exact quote.',1200);
  });
  input.addEventListener('focus',function(){ hovering=true; });
  input.addEventListener('blur',function(){ hovering=false; });
  resetBtn.addEventListener('click',function(){
    live=false; msgCount=0; resetBtn.classList.add('hide'); pause(); thread.classList.remove('hm-live'); run();
  });

  function showPick(){
    var pk=document.createElement('div');pk.className='hm-pick';
    pk.innerHTML='<small>How would you like to get it?</small><div class="hm-opts">'+
      '<button type="button" data-opt="Pick up at the gate">Pick up</button>'+
      '<button type="button" data-opt="Delivery to your hostel">Delivery</button>'+
      '<button type="button" data-opt="Arrange a time in chat">Pick a time</button></div>';
    thread.appendChild(pk); toEnd();
  }
  function showOffer(){
    var pk=document.createElement('div');pk.className='hm-pick hm-offer';
    pk.innerHTML='<small>Make a counter offer</small><div class="hm-opts">'+
      '<button type="button" data-off="0.9">10% less</button>'+
      '<button type="button" data-off="0.8">20% less</button>'+
      '<button type="button" data-off="mine">Name my price</button></div>';
    thread.appendChild(pk); toEnd();
  }
  function booked(label){
    var pk=thread.querySelector('.hm-pick'); if(pk) pk.remove();
    retireQuotes();
    var d=document.createElement('div');d.className='hm-ai-note hm-done';
    d.innerHTML='<i class="fa-solid fa-circle-check"></i>';
    var s=document.createElement('span');s.textContent='Booked: '+label+' \u00B7 '+money(curPrice||priceOf(cur.q));
    d.appendChild(s);thread.appendChild(d); toEnd();
    reply('Booked. I will message you here as soon as it is ready.',1000,function(){
      var again=document.createElement('button');again.type='button';again.className='hm-again';
      again.innerHTML='<i class="fa-solid fa-rotate"></i> Try another chat';
      thread.appendChild(again); toEnd();
    });
  }
  thread.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('button'); if(!t) return;
    if(t.classList.contains('hm-acc')){
      if(t.disabled||thread.querySelector('.hm-pick')) return;
      goLive(); t.disabled=true; t.textContent='Accepted'; showPick(); return;
    }
    if(t.getAttribute('data-act')==='counter'){
      if(thread.querySelector('.hm-pick')) return;
      goLive(); showOffer(); return;
    }
    if(t.getAttribute('data-act')==='ask'){
      goLive(); chipsEl.classList.add('hm-pulse'); setTimeout(function(){chipsEl.classList.remove('hm-pulse')},1600);
      input.focus(); return;
    }
    var off=t.getAttribute('data-off');
    if(off){
      var pk=thread.querySelector('.hm-offer'); if(pk) pk.remove();
      if(off==='mine'){ input.value='Can you do \u20A6'; input.focus(); return; }
      counterTo(round500((curPrice||priceOf(cur.q))*parseFloat(off))); return;
    }
    var opt=t.getAttribute('data-opt');
    if(opt){ booked(opt); return; }
    if(t.classList.contains('hm-again')){ resetBtn.click(); }
  });
  function setHead(c){
    $('hmName').textContent=c.name;
    var av=$('hmAv'); av.innerHTML='<i class="fa-solid '+c.icon+'"></i>'; av.style.background=c.col; av.style.color='#173A33';
    $('hmCat').textContent=c.cat+' \u00B7 verified';
    $('hmTag').textContent=c.tag;
    $('hmFloatName').textContent=c.name;
    $('hmAi').textContent=c.ai;
  }
  function stop(){
    running=false;
    pause();
    thread.classList.remove('hm-out');
    if(!live) thread.innerHTML='';
  }
  function run(){
    var c=pick(); cur=c;
    timers=[]; shown=0; noteShown=false; quoteShown=false; msgCount=0; curPrice=priceOf(c.q);
    thread.classList.remove('hm-out','hm-live');
    thread.innerHTML='';
    setHead(c);
    if(RM){
      c.msgs.forEach(function(m){bubble(m[0],m[1])});
      shown=c.msgs.length;
      aiNote(c.aiNote);
      quote(c.q);
      return;
    }
    var t=600;
    c.msgs.forEach(function(m){
      if(m[0]==='me'){
        (function(text){later(t,function(){bubble('me',text);shown++})})(m[1]);
        t+=1500;
      } else {
        var w=Math.min(2400,1000+m[1].length*32);
        (function(text){later(t,typing);later(t+w,function(){untyping();bubble('them',text);shown++})})(m[1]);
        t+=w+1300;
      }
    });
    later(t,function(){aiNote(c.aiNote)}); t+=1600;
    later(t,function(){quote(c.q)}); t+=1200;
    later(t,holdEnd);
  }
  if('IntersectionObserver' in window){
    var dio=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){ if(!running){running=true; if(!live) run()} }
      else if(running){ stop() }
    })},{threshold:.35});
    dio.observe(demo);
  } else { running=true; run(); }
}
})();

/* ===== "List a service" button: hide while scrolling down, show again when scrolling up or at the top ===== */
(function(){
  var fab=document.getElementById('fab'); if(!fab) return;
  var last=window.scrollY, busy=false;
  window.addEventListener('scroll',function(){
    if(busy) return; busy=true;
    requestAnimationFrame(function(){
      busy=false;
      var y=window.scrollY;
      if(y<120) fab.classList.remove('fab-hide');
      else if(y>last+6) fab.classList.add('fab-hide');
      else if(y<last-6) fab.classList.remove('fab-hide');
      last=y;
    });
  },{passive:true});
})();

/* ===== "List a service" button: only on Dashboard and Services pages ===== */
(function(){
  var fab=document.getElementById('fab'); if(!fab) return;
  var show=['dashboard','browse','customer'];
  function route(){ var r=(location.hash.split('/')[1]||'dashboard'); fab.classList.toggle('fab-off', show.indexOf(r)<0); }
  window.addEventListener('hashchange', route);
  route();
})();

/* ===== Welcome back: a one-time "what's new" message for people who used the app before the redesign ===== */
(function(){
  var KEY = 'uw_whats_new_v3';
  function store(){ try { return window.localStorage; } catch (e) { return null; } }
  function seen(){ var s = store(); return !!(s && s.getItem(KEY)); }
  function returning(){ var s = store(); return !!(s && s.getItem('uw_onboarded')); }
  function markSeen(){ var s = store(); if (s) s.setItem(KEY, '1'); }
  function busy(){
    var ob = document.getElementById('onboard'), cg = document.getElementById('cookieGate');
    return (ob && !ob.classList.contains('hide')) || (cg && !cg.classList.contains('hide'));
  }
  function close(wrap){ markSeen(); wrap.remove(); document.removeEventListener('keydown', onKey); }
  function onKey(e){ if (e.key === 'Escape') { var w = document.querySelector('.wb-wrap'); if (w) close(w); } }

  function show(){
    var items = [
      ['fa-palette', 'A fresh look', 'Calmer screens and a clearer menu. Each listing now shows the provider\u2019s photo beside their details.'],
      ['fa-truck', 'Pick up or delivery', 'Agree a price, then choose pickup or delivery. The provider confirms your order in the same chat.'],
      ['fa-camera', 'Reviews with photos', 'Add one photo to your review so other students can see the work.'],
      ['fa-user-astronaut', 'Pick your avatar', 'Choose one of six characters for your profile instead of a photo.'],
      ['fa-robot', 'AI assistant', 'Ask about services, listings or plans. It answers questions for everyone. With a Pro listing it can also act for you, and it always asks you to confirm first.'],
      ['fa-comments', 'Better messages', 'Search your chats, filter unread ones, and see each person\u2019s avatar. Messages from the same person now group neatly.'],
      ['fa-reply', 'Reply, forward and react', 'Press and hold a message to reply, forward, copy, delete or react with an emoji.'],
      ['fa-wand-magic-sparkles', 'Write with AI', 'Let the AI draft a message for you. You read it, change it and send it yourself.'],
      ['fa-microphone', 'Voice notes and files', 'Pro accounts can send voice notes, photos, videos and documents in chat.'],
      ['fa-location-dot', 'Share your location', 'Send where you are in one tap so the provider can find you on campus.'],
      ['fa-flag', 'Report and block', 'Something wrong? Report a person to the UBEN Link team or block them right from the chat.']
    ];
    var wrap = document.createElement('div');
    wrap.className = 'wb-wrap';
    wrap.innerHTML =
      '<div class="wb-card" role="dialog" aria-modal="true" aria-labelledby="wbTitle">' +
        '<button type="button" class="wb-x" data-wb="close" aria-label="Close">&times;</button>' +
        '<div class="wb-hello"><span class="wb-badge"><i class="fa-solid fa-hand-sparkles"></i></span>' +
          '<div><p class="wb-eyebrow">Welcome back</p><h2 id="wbTitle">UBEN Link has a new look</h2></div></div>' +
        '<p class="wb-lead">Thank you for your patience while we redesigned the app. Here is what is new.</p>' +
        '<ul class="wb-list">' + items.map(function(it, i){
          return '<li class="wb-item" style="--i:' + i + '"><span class="wb-ico"><i class="fa-solid ' + it[0] + '"></i></span>' +
                 '<div><b>' + it[1] + '</b><span>' + it[2] + '</span></div></li>';
        }).join('') + '</ul>' +
        '<div class="wb-actions">' +
          '<button type="button" class="wb-main" data-wb="close">Got it</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function(e){
      if (e.target === wrap) return close(wrap);
      var b = e.target.closest('[data-wb]'); if (!b) return;
      if (b.dataset.wb === 'ai') { close(wrap); location.hash = '#/assistant'; return; }
      if (b.dataset.wb === 'msg') { close(wrap); location.hash = '#/messages'; return; }
      close(wrap);
    });
    document.addEventListener('keydown', onKey);
    var card = wrap.querySelector('.wb-card'); if (card) card.scrollTop = 0;
    var main = wrap.querySelector('.wb-main'); if (main) main.focus({ preventScroll: true });
  }

  var waited = 0;
  function start(){
    if (seen() || !returning()) return;
    if (busy()) { if (waited < 120) { waited++; setTimeout(start, 500); } return; }
    show();
  }
  setTimeout(start, 900);
})();
