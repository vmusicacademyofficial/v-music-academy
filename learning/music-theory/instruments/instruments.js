(() => {
'use strict';
const one=(sel,root=document)=>root.querySelector(sel),all=(sel,root=document)=>[...root.querySelectorAll(sel)];
const activity=one('[data-instrument-practice]');
if(activity){
 const cases=JSON.parse(activity.dataset.instrumentPractice),prompt=one('.activity-prompt',activity),choices=one('[data-choices]',activity),status=one('.activity-feedback',activity),counter=one('.practice-counter',activity);
 let index=0,answers=Array(cases.length).fill(false),attempted=Array(cases.length).fill(false);
 const counts=()=>{counter.textContent='Challenge '+(index+1)+' / '+cases.length+' · '+answers.filter(Boolean).length+' correct';};
 const render=()=>{const [question,right,options,why]=cases[index];prompt.textContent=question;choices.replaceChildren();status.textContent='Choose an answer.';status.className='feedback activity-feedback';counts();
  options.forEach(option=>{const b=document.createElement('button');b.type='button';b.className='practice-btn';b.textContent=option;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{const ok=option===right;attempted[index]=true;answers[index]=ok;all('button',choices).forEach(x=>{x.setAttribute('aria-pressed','false');x.removeAttribute('data-chosen');});b.setAttribute('aria-pressed','true');b.dataset.chosen='true';status.textContent=ok?'Correct! '+why:'Not quite. Read the clue and try again.';status.className='feedback activity-feedback '+(ok?'good':'retry');counts();});choices.append(b);});
 };
 one('[data-new-case]',activity).addEventListener('click',()=>{if(index===cases.length-1){if(attempted.every(Boolean)){prompt.textContent='Practice complete!';choices.replaceChildren();status.textContent='You answered '+answers.filter(Boolean).length+' of '+cases.length+' correctly. Restart to practise again.';status.className='feedback activity-feedback good';}else{index=attempted.findIndex(v=>!v);render();}return;}index++;render();});
 one('[data-restart-cases]',activity).addEventListener('click',()=>{index=0;answers.fill(false);attempted.fill(false);render();});render();
}
// Isolated educational waveform models, not sampled or recorded instruments.
let ctx,active=[],stopTimer;
const info=one('[data-sound-status]');
const stop=()=>{clearTimeout(stopTimer);for(const node of active){try{node.stop()}catch{} }active=[];};
function start(kind){
 stop();try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('unsupported');
  ctx||=new Audio();if(ctx.state==='suspended')ctx.resume().catch(()=>{if(info)info.textContent='Sound unavailable on this browser.';});
  const t=ctx.currentTime+.025;
  const add=(freq,vol,attack,decay,type='sine')=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;o.type=type;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+decay);o.connect(g);g.connect(ctx.destination);active.push(o);o.onended=()=>{o.disconnect();g.disconnect();active=active.filter(n=>n!==o);};o.start(t);o.stop(t+decay+.025);};
  const noise=(vol,decay,hz)=>{const len=Math.floor(ctx.sampleRate*decay);const buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0);for(let i=0;i<len;i++)data[i]=(Math.random()*2-1);const s=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=buf;filter.type='lowpass';filter.frequency.value=hz;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+decay);s.connect(filter);filter.connect(g);g.connect(ctx.destination);active.push(s);s.onended=()=>{s.disconnect();filter.disconnect();g.disconnect();active=active.filter(n=>n!==s);};s.start(t);s.stop(t+decay);};
  const harmonics=(f,weights,attack,decay)=>weights.forEach((v,i)=>{if(v>0)add(f*(i+1),v,attack,decay);});
  switch(kind){
   case 'plucked':harmonics(220,[.085,.04,.022,.012,.006],.008,.75);break;
   case 'bowed':harmonics(220,[.06,.028,.026,.015,.009,.005],.12,1.02);break;
   case 'air':harmonics(440,[.082,.009,.004],.09,.9);noise(.009,.36,2800);break;
   case 'reed':harmonics(220,[.07,0,.03,0,.015,0,.008],.055,.95);break;
   case 'double':harmonics(220,[.04,.038,.025,.022,.012,.008],.07,.95);break;
   case 'brass':harmonics(262,[.048,.038,.032,.018,.011,.009],.10,1);break;
   case 'lowbrass':harmonics(110,[.07,.031,.014,.009,.005],.15,1);break;
   case 'drum':add(130.81,.13,.008,.55);add(196,.028,.008,.22);noise(.025,.10,800);break;
   case 'snare':noise(.12,.28,4200);add(180,.028,.008,.12);break;
   case 'bar':add(523.25,.12,.006,.24);add(2093,.018,.006,.07);break;
   case 'metal':[780,1011,1541,2120,2917].forEach((f,i)=>add(f,.025/(i+1),.004,.75));break;
  }
  if(info)info.textContent='Playing a simplified sound model…';stopTimer=setTimeout(()=>{if(info)info.textContent='Ready to compare another sound model.'},1200);
 }catch{if(info)info.textContent='Sound is unavailable on this browser. Try the external instrument guide.';}
}
all('[data-model]').forEach(b=>b.addEventListener('click',()=>start(b.dataset.model)));
one('[data-stop-model]')?.addEventListener('click',()=>{stop();if(info)info.textContent='Sound stopped.';});
window.addEventListener('pagehide',stop);
})();