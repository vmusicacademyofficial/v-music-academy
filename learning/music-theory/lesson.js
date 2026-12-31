(() => {
'use strict';
const one=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>[...root.querySelectorAll(s)];
const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!=null)el.textContent=txt;return el;};
const feedback=(el,msg,ok)=>{el.textContent=msg;el.className='feedback'+(ok===true?' good':ok===false?' retry':'');};
function notation(node,clef,positions=[],labels=[]){
 node.replaceChildren(make('div','staff-lines'));
 if(clef){const c=make('span','clef-symbol',clef==='treble'?'𝄞':'𝄢');c.setAttribute('aria-hidden','true');node.append(c);}
 positions.forEach((pos,i)=>{
  const x=positions.length===1?58:32+i*(54/Math.max(positions.length-1,1));
  const place=(cls,p)=>{const el=make('span',cls);el.style.setProperty('--pos',p);el.style.setProperty('--x',x+'%');el.setAttribute('aria-hidden','true');node.append(el);return el;};
  if(pos<0){for(let p=-2;p>=pos;p-=2)place('ledger',p);}
  if(pos>8){for(let p=10;p<=pos;p+=2)place('ledger',p);}
  place('note-dot',pos);
  if(labels[i]){const l=place('note-label',pos);l.textContent=labels[i];}
 });
}
all('[data-staff]').forEach(n=>notation(n,n.dataset.clef,(n.dataset.notes||'').split(',').filter(Boolean).map(Number),(n.dataset.labels||'').split(',')));
const quiz=one('[data-quiz]');
if(quiz){
 const qs=all('.quiz-question',quiz), score=one('.quiz-score',quiz), state=Array(qs.length).fill(null);
 const update=()=>{const answered=state.filter(v=>v!==null).length,correct=state.filter(v=>v===true).length;score.textContent=correct+' / '+qs.length+' correct · '+answered+' answered';};
 qs.forEach((q,i)=>all('.answer-btn',q).forEach(b=>b.addEventListener('click',()=>{
  const right=b.dataset.correct==='yes';state[i]=right;all('.answer-btn',q).forEach(a=>{a.classList.remove('correct','wrong');a.setAttribute('aria-pressed','false');});b.classList.add(right?'correct':'wrong');b.setAttribute('aria-pressed','true');feedback(one('.feedback',q),(right?'Correct! ':'Not quite. ')+q.dataset.explanation,right);update();
 })));
 one('[data-reset-quiz]',quiz).addEventListener('click',()=>{state.fill(null);all('.answer-btn',quiz).forEach(b=>{b.classList.remove('correct','wrong');b.setAttribute('aria-pressed','false');});qs.forEach(q=>feedback(one('.feedback',q),'Choose an answer.'));update();});update();
}
one('[data-print]')?.addEventListener('click',()=>window.print());
const act=one('[data-activity]');if(!act)return;
const mode=act.dataset.activity,prompt=one('.activity-prompt',act),body=one('.activity-body',act),result=one('.activity-feedback',act),next=one('[data-next]',act);
let idx=0;
const btn=(label,onClick,cls='practice-btn')=>{const b=make('button',cls,label);b.type='button';b.addEventListener('click',onClick);return b;};
const sequence=(list)=>list[idx%list.length];
function advance(){idx++;render();}
let clef='treble',picked=[],toneFirst=null;
const keys=[['C4',0],['C♯4 / D♭4',1],['D4',2],['D♯4 / E♭4',3],['E4',4],['F4',5],['F♯4 / G♭4',6],['G4',7],['G♯4 / A♭4',8],['A4',9],['A♯4 / B♭4',10],['B4',11],['C5',12]];
let audioCtx;
function play(midi){
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audioCtx||=new Audio();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),t=audioCtx.currentTime;osc.type='sine';osc.frequency.value=261.625565*Math.pow(2,midi/12);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.11,t+.015);gain.gain.exponentialRampToValueAtTime(.0001,t+.55);osc.connect(gain);gain.connect(audioCtx.destination);osc.start(t);osc.stop(t+.58);}
 catch{/* Pitch selection remains usable even without audio. */}
}
function keyboard(onChoose){
 const k=make('div','keyboard');k.setAttribute('role','group');k.setAttribute('aria-label','Piano keys from C4 to C5');let whites=0;
 keys.forEach(([name,n])=>{const black=[1,3,6,8,10].includes(n);const b=btn(black?name.replaceAll(/[45]/g,'').replace(' / ',' / '):name,(e)=>{play(n);onChoose(n,b,k);},'');b.dataset.pitch=n;b.setAttribute('aria-label',name);
 if(black){b.className='black';b.style.setProperty('--left',(whites/8*100)+'%');}else whites++;
 k.append(b);});
 return k;
}
function render(){
 body.replaceChildren();feedback(result,'');next.hidden=false;
 if(mode==='stave'){
  const targets=[4,3,8,1,0,7,2,5,6],pos=sequence(targets),label=p=>p%2?'Space '+((p+1)/2):'Line '+(p/2+1);
  prompt.textContent='Select '+label(pos).toLowerCase()+'.';
  const board=make('div','notation position-trainer');board.append(make('div','staff-lines'));const grid=make('div','position-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label','Staff positions from top to bottom');
  for(let p=8;p>=0;p--){const b=btn('',()=>{all('button',grid).forEach(x=>x.classList.remove('chosen'));b.classList.add('chosen');feedback(result,p===pos?'Correct! This is '+label(pos).toLowerCase()+'.':'Try again. Count '+(pos%2?'spaces':'lines')+' from the bottom.',p===pos);},'');b.setAttribute('aria-label',label(p));grid.append(b);}
  board.append(grid);body.append(board);
 }else if(mode==='clefs'){
  const options=make('div','activity-controls');['treble','bass'].forEach(c=>{const b=btn(c==='treble'?'Treble clef':'Bass clef',()=>{clef=c;idx=0;render();});b.setAttribute('aria-pressed',String(c===clef));options.append(b);});body.append(options);
  const positions=clef==='treble'?[2,5,0,8,-2,3,6,1,7,4,10]:[6,1,8,3,10,0,2,5,4,7,-2];
  const pos=sequence(positions),names=clef==='treble'?['C','D','E','F','G','A','B','C','D','E','F','G','A']:['E','F','G','A','B','C','D','E','F','G','A','B','C'];const correct=names[pos+2];
  prompt.textContent='Name the note shown in the '+clef+' clef.';
  const board=make('div','notation');board.setAttribute('role','img');board.setAttribute('aria-label','A note in the '+clef+' clef at '+(pos===-2?'first ledger line below':pos===10?'first ledger line above':pos%2?'space '+((pos+1)/2):'line '+(pos/2+1)));notation(board,clef,[pos]);body.append(board);
  const choices=make('div','activity-controls');'ABCDEFG'.split('').forEach(letter=>choices.append(btn(letter,()=>{feedback(result,letter===correct?'Correct! The note is '+correct+'.':'Not quite. Use the '+clef+' clef line and space names, then try again.',letter===correct);})));body.append(choices);
 }else if(mode==='duration'){
  picked=[];const target=sequence([16,12,10,8,14,20]);const frac=n=>String(n/4).replace('.25','¼').replace('.5','½').replace('.75','¾').replace(/^0(?=[¼½¾])/,'');
  prompt.textContent='Build '+frac(target)+' crotchet beat'+(target===4?'':'s')+'.';
  const total=make('div','beat-total'),seq=make('div','beat-sequence'),controls=make('div','activity-controls');
  const redraw=()=>{const sum=picked.reduce((s,n)=>s+n[1],0);total.textContent=frac(sum)+' / '+frac(target)+' beats';seq.replaceChildren();if(!picked.length)seq.append(make('span','small-copy','Choose notes or rests below.'));picked.forEach(([name])=>seq.append(make('span','beat-chip',name)));feedback(result,sum===target?'Correct! The durations add up to the target.':sum>target?'Too many beats. Undo a choice and try again.':'Add more durations to reach the target.',sum===target?true:sum>target?false:undefined);};
  [['Semibreve',16],['Minim',8],['Crotchet',4],['Quaver',2],['Semiquaver',1],['Crotchet rest',4]].forEach(item=>controls.append(btn(item[0]+' · '+frac(item[1]),()=>{if(picked.length<20){picked.push(item);redraw();}})));
  const undo=btn('Undo',()=>{picked.pop();redraw();}),reset=btn('Clear',()=>{picked=[];redraw();});body.append(total,seq,controls,undo,reset);redraw();
 }else if(mode==='accidental'){
  const targets=[['D♭4',1],['G♭4',6],['E♯4',5],['A♯4',10],['D♯4',3],['B♯4',12],['A♭4',8],['C♮4',0],['B double-flat (B♭♭), octave 4',9]];const [spelling,key]=sequence(targets);
  prompt.textContent='Find '+spelling+' on the keyboard.';
  body.append(keyboard((n,b,k)=>{all('button',k).forEach(x=>x.classList.remove('selected'));b.classList.add('selected');feedback(result,n===key?'Correct! '+spelling+' uses '+keys[key][0]+' on this keyboard.':'Try again. Consider how the accidental changes the natural note.',n===key);}));
 }else if(mode==='distance'){
  next.hidden=true;toneFirst=null;prompt.textContent='Choose two keys.';
  const label=make('p','beat-total','No keys selected');body.append(label);
  body.append(keyboard((n,b,k)=>{if(toneFirst===null){all('button',k).forEach(x=>x.classList.remove('selected'));toneFirst=n;b.classList.add('selected');label.textContent=keys[n][0]+' → choose another key';feedback(result,'');}else{b.classList.add('selected');const diff=Math.abs(n-toneFirst);label.textContent=keys[toneFirst][0]+' → '+keys[n][0];feedback(result,diff===0?'Same pitch: 0 semitones.':diff===1?'1 semitone (half step).':diff===2?'2 semitones (one tone).':diff+' semitones ('+(diff/2)+' tones).',true);toneFirst=null;}}));
  body.append(btn('Clear selection',()=>render()));
 }
}
next.addEventListener('click',advance);render();
})();