(() => {
'use strict';
const one=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>[...root.querySelectorAll(s)];
const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!=null)el.textContent=txt;return el;};
const feedback=(el,msg,ok)=>{el.textContent=msg;el.classList.remove('good','retry');el.classList.add('feedback');el.className=el.className.replace(/\s+(good|retry)\b/g,'')+(ok===true?' good':ok===false?' retry':'');};

function drawOrnament(node,kind){
 node.replaceChildren();
 const glyphs={trill:'tr',turn:String.fromCodePoint(0x1D197),inverted:String.fromCodePoint(0x1D198),slash:String.fromCodePoint(0x1D194),grace:String.fromCodePoint(0x1D195)};
 if(kind==='upper'||kind==='lower'){
   const zig=make('span','mordent-zig');for(let i=0;i<6;i++){const seg=make('i','');seg.style.setProperty('--seg',i);zig.append(seg);}if(kind==='lower')zig.append(make('i','mordent-stroke'));node.append(zig);
 }else node.append(make('span',kind==='trill'?'trill-glyph':'ornament-glyph',glyphs[kind]||''));
}
all('[data-ornament-symbol]').forEach(el=>drawOrnament(el,el.dataset.ornamentSymbol));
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
const score=window.VMAStaff;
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

let scheduled=[];
function soundEvents(events){
  try{
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
    audioCtx||=new Audio();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
    scheduled.forEach(o=>{try{o.stop();}catch{}});scheduled=[];
    const start=audioCtx.currentTime+.025;
    events.forEach(e=>{const osc=audioCtx.createOscillator(),g=audioCtx.createGain(),t=start+e.when,end=t+e.dur;osc.type='sine';osc.frequency.value=261.625565*2**(e.pitch/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(e.vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,end);osc.connect(g);g.connect(audioCtx.destination);osc.start(t);osc.stop(end+.015);scheduled.push(osc);osc.onended=()=>{scheduled=scheduled.filter(o=>o!==osc);osc.disconnect();g.disconnect();};});
  }catch{/* Activities still work without audio. */}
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

 }else if(mode==='meter'){
  const cases=[['2/4',2,2,'Simple duple'],['3/4',3,2,'Simple triple'],['4/4',4,2,'Simple quadruple'],['6/8',2,3,'Compound duple'],['9/8',3,3,'Compound triple'],['12/8',4,3,'Compound quadruple']];
  const [sig,beats,division,correct]=sequence(cases);prompt.textContent='Classify '+sig+' time.';
  const display=make('div','meter-activity'),symbol=make('div','time-symbol');symbol.setAttribute('aria-label',sig+' time');sig.split('/').forEach(n=>symbol.append(make('b','',n)));display.append(symbol);
  const groups=make('div','meter-groups');groups.setAttribute('aria-label',beats+' groups of '+division+' subdivisions');
  for(let i=0;i<beats;i++){const g=make('div','meter-group');for(let j=0;j<division;j++)g.append(make('span','pulse-dot'+(j===0?' strong':''),j===0?String(i+1):'+'));groups.append(g);}display.append(groups);body.append(display);score?.add(body,score.meter(sig,beats,division));
  body.append(btn('Listen to the grouping',()=>{const tones=[];for(let i=0;i<beats*division;i++)tones.push({pitch:i===0?19:i%division===0?12:5,when:i*.23,dur:.075,vol:i%division===0?.12:.055});soundEvents(tones);}));
  const choices=make('div','activity-controls');cases.forEach(c=>choices.append(btn(c[3],()=>feedback(result,c[3]===correct?'Correct! '+sig+' has '+beats+' main beats, each subdivided into '+division+'.':'Not quite. Count the main beats (highlighted) and subdivisions in each group.',c[3]===correct))));body.append(choices);
 }else if(mode==='scale'){
  const scales=[
   ['C major','C D E F G A B C',[0,2,4,5,7,9,11,12],'T T S T T T S'],
   ['G major','G A B C D E F♯ G',[7,9,11,12,14,16,18,19],'T T S T T T S'],
   ['F major','F G A B♭ C D E F',[5,7,9,10,12,14,16,17],'T T S T T T S'],
   ['D major','D E F♯ G A B C♯ D',[2,4,6,7,9,11,13,14],'T T S T T T S'],
   ['A natural minor','A B C D E F G A',[9,11,12,14,16,17,19,21],'T S T T S T T'],
   ['A harmonic minor','A B C D E F G♯ A',[9,11,12,14,16,17,20,21],'T S T T S 3S S'],
   ['A melodic minor ascending','A B C D E F♯ G♯ A',[9,11,12,14,16,18,20,21],'T S T T T T S'],
   ['A melodic minor descending (classical)','A G F E D C B A',[21,19,17,16,14,12,11,9],'T T S T T S T'],
   ['B♭ major','B♭ C D E♭ F G A B♭',[10,12,14,15,17,19,21,22],'T T S T T T S'],
   ['E natural minor','E F♯ G A B C D E',[4,6,7,9,11,12,14,16],'T S T T S T T']
  ];
  const [name,spelling,pitches,pattern]=sequence(scales),notes=spelling.split(' ');let progress=1;
  prompt.textContent='Build '+name+'.';const hint=make('p','small-copy','Step pattern: '+pattern+' (T = tone, S = semitone, 3S = three semitones)');const strip=make('div','scale-strip');const options=make('div','activity-controls');const done=btn('Listen to completed scale',()=>soundEvents(pitches.map((pitch,i)=>({pitch,when:i*.33,dur:.29,vol:.085}))));done.disabled=true;
  const hear=btn('Hear tonic',()=>soundEvents([{pitch:pitches[0],when:0,dur:.4,vol:.085}]));const staffBox=make('div','');body.append(hint,strip,staffBox,options,hear,done);
  function redraw(){
   strip.replaceChildren();notes.forEach((n,i)=>{const cell=make('div','scale-cell'+(i===progress?' current-step':''));cell.append(make('b','',i<progress?n:'?'),make('small','',String(i+1)));strip.append(cell);});
   if(score)score.staff(staffBox,{notes:notes.map((n,i)=>i<progress?score.fromMidi(pitches[i],n):{n:null}),units:notes.length,label:'Scale so far: '+notes.slice(0,progress).join(' ')});
   options.replaceChildren();
   if(progress===notes.length){done.disabled=false;feedback(result,'Excellent! You completed '+name+'.',true);return;}
   const correct=notes[progress],letter=correct[0],step=pattern.split(' ')[progress-1];
   [letter+'♭',letter,letter+'♯'].forEach(n=>options.append(btn(n,()=>{if(n===correct){soundEvents([{pitch:pitches[progress],when:0,dur:.35,vol:.085}]);progress++;feedback(result,'Correct! Continue with the next scale degree.',true);redraw();}else{feedback(result,'Try again. The next note is '+step+' from the previous note; keep the correct letter name.',false);}})));
  }redraw();
 }else if(mode==='interval'){
  const cases=[
   ['C4','E4',0,4,'Major third',['Minor third','Major third','Perfect fourth'],'C–E spans three letters and four semitones.'],
   ['C4','E♭4',0,3,'Minor third',['Major third','Minor third','Augmented second'],'C–E♭ spans three letters and three semitones.'],
   ['D4','A4',2,9,'Perfect fifth',['Perfect fourth','Perfect fifth','Minor sixth'],'D–A spans five letters and seven semitones.'],
   ['C4','F♯4',0,6,'Augmented fourth',['Perfect fourth','Diminished fifth','Augmented fourth'],'C–F♯ spans four letters and six semitones.'],
   ['C4','G♭4',0,6,'Diminished fifth',['Augmented fourth','Diminished fifth','Perfect fifth'],'C–G♭ spans five letters and six semitones.'],
   ['E4','C5',4,12,'Minor sixth',['Major sixth','Minor sixth','Perfect fifth'],'E–C spans six letters and eight semitones.'],
   ['F4','E5',5,16,'Major seventh',['Minor seventh','Major seventh','Perfect octave'],'F–E spans seven letters and eleven semitones.'],
   ['G4','G5',7,19,'Perfect octave',['Perfect fifth','Perfect octave','Major seventh'],'Same letter name one octave higher: eight letters, twelve semitones.'],
   ['C4','D♭4',0,1,'Minor second',['Major second','Minor second','Augmented unison'],'C–D♭ has two letter names and one semitone.']
  ];
  const [a,b,low,high,correct,options,why]=sequence(cases);prompt.textContent='Identify the ascending interval.';const pair=make('div','pitch-pair');pair.append(make('span','',a),make('span','pitch-arrow','→'),make('span','',b));body.append(pair);score?.add(body,{notes:[a,b],label:a+' to '+b});
  const sounds=make('div','activity-controls');sounds.append(btn('Hear melodic interval',()=>soundEvents([{pitch:low,when:0,dur:.4,vol:.09},{pitch:high,when:.48,dur:.4,vol:.09}])),btn('Hear harmonic interval',()=>soundEvents([{pitch:low,when:0,dur:.6,vol:.065},{pitch:high,when:0,dur:.6,vol:.065}])));body.append(sounds);
  const choices=make('div','activity-controls');options.forEach(n=>choices.append(btn(n,()=>feedback(result,n===correct?'Correct! '+why:'Not quite. Count both letter names first, then count semitones.',n===correct))));body.append(choices);
 }else if(mode==='triad'){
  const cases=[
   ['C','C4 E4 G4',[0,4,7],'Major','Root position'],
   ['C','E♭4 G4 C5',[3,7,12],'Minor','First inversion'],
   ['G','D4 G4 B4',[2,7,11],'Major','Second inversion'],
   ['C','C4 E♭4 G♭4',[0,3,6],'Diminished','Root position'],
   ['C','E4 G♯4 C5',[4,8,12],'Augmented','First inversion'],
   ['D','A3 D4 F4',[-3,2,5],'Minor','Second inversion'],
   ['F','A4 C5 F5',[9,12,17],'Major','First inversion'],
   ['B','F4 B4 D5',[5,11,14],'Diminished','Second inversion'],
   ['C','G♯4 C5 E5',[8,12,16],'Augmented','Second inversion']
  ];
  const [root,spelling,pitches,quality,inversion]=sequence(cases);prompt.textContent='Identify the '+root+'-root triad.';let selectedQuality=null,selectedInversion=null;
  const display=make('div','chord-practice');const notes=spelling.split(' ');[...notes].reverse().forEach((n,i)=>display.append(make('span',i===2?'bass-note':'',n+(i===2?' · bass':''))));body.append(display);score?.add(body,score.chordSeq([notes]));
  const sounds=make('div','activity-controls');sounds.append(btn('Hear chord',()=>soundEvents(pitches.map(pitch=>({pitch,when:0,dur:.65,vol:.055})))),btn('Hear notes from bass',()=>soundEvents(pitches.map((pitch,i)=>({pitch,when:i*.38,dur:.34,vol:.085})))));body.append(sounds);
  const qualityGroup=make('div','activity-controls'),inversionGroup=make('div','activity-controls');
  function judge(){if(selectedQuality===null||selectedInversion===null){feedback(result,'Choose both quality and inversion.');return;}const q=selectedQuality===quality,v=selectedInversion===inversion;feedback(result,q&&v?'Correct! This is '+root+' '+quality.toLowerCase()+' in '+inversion.toLowerCase()+'.':(q?'Quality is correct.':'Check the chord’s third and fifth above the root.')+' '+(v?'Inversion is correct.':'Check which chord member is lowest.'),q&&v);}
  ['Major','Minor','Diminished','Augmented'].forEach(n=>{const b=btn(n,()=>{all('button',qualityGroup).forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');selectedQuality=n;judge();});b.setAttribute('aria-pressed','false');qualityGroup.append(b);});
  ['Root position','First inversion','Second inversion'].forEach(n=>{const b=btn(n,()=>{all('button',inversionGroup).forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');selectedInversion=n;judge();});b.setAttribute('aria-pressed','false');inversionGroup.append(b);});
  body.append(make('p','choice-title','Chord quality'),qualityGroup,make('p','choice-title','Inversion'),inversionGroup);

 }else if(mode==='cadence'){
  const cases=[
    ['C major','V','I','G major','C major',[-17,-1,2,7],[-12,4,7,12],'Perfect','The dominant resolves to the tonic.'],
    ['C major','I','V','C major','G major',[-12,4,7,12],[-5,-1,2,7],'Imperfect','The phrase ends on the dominant.'],
    ['C major','IV','I','F major','C major',[-7,0,5,9],[-12,4,7,12],'Plagal','The subdominant moves to the tonic.'],
    ['C major','V','vi','G major','A minor',[-5,-1,2,7],[-3,0,4,9],'Interrupted','The dominant moves to the submediant instead of tonic.'],
    ['G major','IV','I','C major','G major',[-12,0,4,7],[-5,-1,2,7],'Plagal','IV moves to I.'],
    ['D major','V','I','A major','D major',[-3,1,4,9],[-10,6,9,14],'Perfect','V resolves to I.'],
    ['A minor','V','i','E major','A minor',[-8,-1,4,8],[-3,0,4,9],'Perfect','The major dominant resolves to minor tonic.'],
    ['A minor','V','VI','E major','F major',[-8,-1,4,8],[-7,0,5,9],'Interrupted','V moves to VI instead of i.']
  ];
  const [key,a,b,an,bn,ap,bp,correct,why]=sequence(cases);prompt.textContent='Identify this cadence in '+key+'.';
  const row=make('div','cadence-path practice-cadence');[[a,an],[b,bn]].forEach(([r,n],i)=>{if(i)row.append(make('b','','→'));const box=make('span','',r);box.append(make('small','',n));row.append(box);});body.append(row,btn('Listen to the cadence',()=>soundEvents([...ap.map(pitch=>({pitch,when:0,dur:.7,vol:.043})),...bp.map(pitch=>({pitch,when:.8,dur:.95,vol:.043}))])));
  if(score){
   const spelled=p=>score.fromMidi(p,((p%12)+12)%12===1?'C♯':((p%12)+12)%12===8?'G♯':undefined);
   score.add(body,{rows:[{clef:'treble',label:'Upper voices',notes:[{n:ap.slice(1).map(spelled),d:4,label:a},{n:bp.slice(1).map(spelled),d:4,label:b}]},{clef:'bass',label:'Bass',notes:[{n:spelled(ap[0]),d:4},{n:spelled(bp[0]),d:4}]}],unitWidth:65,label:'Cadence '+an+' to '+bn});
  }
  const choices=make('div','activity-controls');['Perfect','Imperfect','Plagal','Interrupted'].forEach(n=>choices.append(btn(n,()=>feedback(result,n===correct?'Correct! '+why:'Not quite. Consider the chord that ends the phrase and the chord before it.',n===correct))));body.append(choices);
 }else if(mode==='transpose'){
  const cases=[
    ['Up a major second','C4 E4 D4 G4','D4 F♯4 E4 A4',[0,4,2,7],[2,6,4,9]],
    ['Down a major second','F4 A4 G4 C5','E♭4 G4 F4 B♭4',[5,9,7,12],[3,7,5,10]],
    ['Up a perfect fourth','G4 B4 A4 D5','C5 E5 D5 G5',[7,11,9,14],[12,16,14,19]],
    ['Down a major third','D4 F♯4 E4 A4','B♭3 D4 C4 F4',[2,6,4,9],[-2,2,0,5]],
    ['Down an octave','C5 B4 G4 E4','C4 B3 G3 E3',[12,11,7,4],[0,-1,-5,-8]],
    ['Up a major second','C4 C♯4 E4 F4','D4 D♯4 F♯4 G4',[0,1,4,5],[2,3,6,7]]
  ];
  const [direction,src,dst,original,pitches]=sequence(cases),srcNotes=src.split(' '),dstNotes=dst.split(' ');let step=0;
  prompt.textContent='Transpose '+direction.toLowerCase()+'.';
  const graphic=make('div','transpose-example'),srcStrip=make('div','scale-strip four'),dstStrip=make('div','scale-strip four');
  srcNotes.forEach(n=>{const c=make('div','scale-cell');c.append(make('b','',n));srcStrip.append(c);});
  const originalStaff=make('div',''),newStaff=make('div','');graphic.append(make('b','','Original'),srcStrip,originalStaff,make('div','transpose-direction',direction),make('b','','Your transposition'),dstStrip,newStaff);body.append(graphic);score?.staff(originalStaff,{notes:srcNotes,label:'Original: '+src});
  const choices=make('div','activity-controls'),audioButtons=make('div','activity-controls'),hearNew=btn('Hear transposed pattern',()=>soundEvents(pitches.map((pitch,i)=>({pitch,when:i*.4,dur:.34,vol:.08}))));hearNew.disabled=true;
  audioButtons.append(btn('Hear original pattern',()=>soundEvents(original.map((pitch,i)=>({pitch,when:i*.4,dur:.34,vol:.08})))),hearNew);body.append(choices,audioButtons);
  function redraw(){dstStrip.replaceChildren();dstNotes.forEach((n,i)=>{const cell=make('div','scale-cell'+(i===step?' current-step':''));cell.append(make('b','',i<step?n:'?'));dstStrip.append(cell);});score?.staff(newStaff,{notes:dstNotes.map((n,i)=>i<step?n:{n:null}),units:dstNotes.length,label:'Transposed notes so far: '+dstNotes.slice(0,step).join(' ')});choices.replaceChildren();if(step===dstNotes.length){hearNew.disabled=false;feedback(result,'Excellent! All four notes are correctly transposed.',true);return;}
   const correct=dstNotes[step],parts=correct.match(/^([A-G])([♯♭]?)(\d+)$/);const [,letter,,octave]=parts;
   choices.append(make('span','choice-title','Transpose '+srcNotes[step]+':'));
   [letter+'♭'+octave,letter+octave,letter+'♯'+octave].forEach(n=>choices.append(btn(n,()=>{if(n===correct){soundEvents([{pitch:pitches[step],when:0,dur:.35,vol:.085}]);step++;feedback(result,'Correct! Apply the same interval to the next note.',true);redraw();}else feedback(result,'Try again. Check the number of semitones and correct letter name.',false);})));
  }redraw();
 }else if(mode==='texture'){
  const cases=[
   ['Monophonic',[[[0,2],[5,2],[2,1],[4,3]]],'One unaccompanied melodic line.'],
   ['Homophonic',[[[7,2],[4,2],[9,1],[5,3]],[[[-12,-8,-5],4],[[-7,-3,0],4]]],'One prominent melody over supporting chords.'],
   ['Polyphonic',[[[4,2],[9,1],[5,2],[7,3]],[[[-5],3],[-1,1],[-3,2],[-8,2]]],'Two independent melodic lines with different motion and rhythm.'],
   ['Heterophonic',[[[0,4],[5,2],[2,2]],[[0,2],[2,1],[0,1],[5,1],[4,1],[2,2]]],'Two performers vary the same basic melody at the same time.']
  ];
  const [correct,voices,why]=sequence(cases);prompt.textContent='Which texture does this example illustrate?';
  const timeline=make('div','texture-listen');const pitchNames=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
  const name=p=>pitchNames[((p%12)+12)%12]+(4+Math.floor(p/12));
  voices.forEach((notes,i)=>{const group=make('div','texture-track');group.append(make('b','','Part '+(i+1)));const line=make('div','texture-line');notes.forEach(([p,d])=>{const label=Array.isArray(p)?p.map(name).join(' + '):name(p);const n=make('span','voice-'+(i%2),label);n.style.setProperty('--dur',d);line.append(n);});group.append(line);timeline.append(group);});body.append(timeline);score?.add(body,score.texture(voices));
  body.append(btn('Listen to the example',()=>{const events=[];voices.forEach((notes,v)=>{let when=0;notes.forEach(([p,d])=>{const list=Array.isArray(p)?p:[p];list.forEach(pitch=>events.push({pitch,when:when*.29,dur:d*.29-.035,vol:list.length>1?.027:v===0?.085:.058}));when+=d;});});soundEvents(events);}));
  const choices=make('div','activity-controls');['Monophonic','Homophonic','Polyphonic','Heterophonic'].forEach(n=>choices.append(btn(n,()=>feedback(result,n===correct?'Correct! '+why:'Try again. Consider whether there is one tune, accompaniment, independent lines or simultaneous variants.',n===correct))));body.append(choices);
 }else if(mode==='ornament'){
  const cases=[
   ['trill','Trill',[{pitch:0,when:0,dur:.13},{pitch:2,when:.14,dur:.13},{pitch:0,when:.28,dur:.13},{pitch:2,when:.42,dur:.13},{pitch:0,when:.56,dur:.4}],'C–D–C–D–C: alternating principal and upper neighbour.'],
   ['upper','Upper mordent',[{pitch:0,when:0,dur:.13},{pitch:2,when:.14,dur:.13},{pitch:0,when:.28,dur:.55}],'C–D–C: principal, upper, principal.'],
   ['lower','Lower mordent',[{pitch:0,when:0,dur:.13},{pitch:-1,when:.14,dur:.13},{pitch:0,when:.28,dur:.55}],'C–B–C: principal, lower, principal.'],
   ['turn','Turn',[{pitch:2,when:0,dur:.15},{pitch:0,when:.16,dur:.15},{pitch:-1,when:.32,dur:.15},{pitch:0,when:.48,dur:.52}],'D–C–B–C: upper, principal, lower, principal.'],
   ['inverted','Inverted turn',[{pitch:-1,when:0,dur:.15},{pitch:0,when:.16,dur:.15},{pitch:2,when:.32,dur:.15},{pitch:0,when:.48,dur:.52}],'B–C–D–C: lower, principal, upper, principal.'],
   ['slash','Acciaccatura',[{pitch:-1,when:0,dur:.055},{pitch:0,when:.07,dur:.72}],'The slashed grace note is very short before the principal note.'],
   ['grace','Appoggiatura',[{pitch:2,when:0,dur:.38},{pitch:0,when:.4,dur:.4}],'The unslashed leaning note takes an appreciable part of the duration.']
  ];
  const [symbol,correct,events,why]=sequence(cases);prompt.textContent='Identify the ornament on the principal note C.';
  const display=make('div','ornament-practice'),mark=make('span','ornament-mark');mark.setAttribute('role','img');mark.setAttribute('aria-label',symbol==='slash'?'A small grace note with slash':symbol==='grace'?'A small grace note without slash':symbol==='trill'?'Letters tr':symbol==='upper'?'Short zigzag':symbol==='lower'?'Short zigzag with vertical stroke':symbol==='turn'?'Horizontal S-shaped ornament':'Inverted horizontal S-shaped ornament');drawOrnament(mark,symbol);display.append(mark,make('span','principal-note','C4'));body.append(display,btn('Listen to ornament',()=>soundEvents(events.map(e=>({...e,vol:.085})))));
  score?.add(body,{...score.ornament(symbol),label:mark.getAttribute('aria-label')+' on C4'});
  const choices=make('div','activity-controls');cases.forEach(c=>choices.append(btn(c[1],()=>feedback(result,c[1]===correct?'Correct! '+why:'Not quite. Compare the ornament symbol and listen to the order of neighbouring notes.',c[1]===correct))));body.append(choices);
 }else if(mode==='distance'){
  next.hidden=true;toneFirst=null;prompt.textContent='Choose two keys.';
  const label=make('p','beat-total','No keys selected'),staffBox=make('div','');body.append(label,staffBox);const pitchName=n=>score.fromMidi(n,keys[n][0].split(' / ')[0].replace(/\d/g,''));
  body.append(keyboard((n,b,k)=>{if(toneFirst===null){all('button',k).forEach(x=>x.classList.remove('selected'));toneFirst=n;b.classList.add('selected');label.textContent=keys[n][0]+' → choose another key';score?.staff(staffBox,{notes:[pitchName(n)],label:'First pitch '+pitchName(n)});feedback(result,'');}else{b.classList.add('selected');const diff=Math.abs(n-toneFirst);score?.staff(staffBox,{notes:[pitchName(toneFirst),pitchName(n)],label:'Selected pitches '+pitchName(toneFirst)+' and '+pitchName(n)});label.textContent=keys[toneFirst][0]+' → '+keys[n][0];feedback(result,diff===0?'Same pitch: 0 semitones.':diff===1?'1 semitone (half step).':diff===2?'2 semitones (one tone).':diff+' semitones ('+(diff/2)+' tones).',true);toneFirst=null;}}));
  body.append(btn('Clear selection',()=>render()));
 }
}
next.addEventListener('click',advance);render();
})();