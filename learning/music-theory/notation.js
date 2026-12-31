/* Reusable short educational notation, using the existing OFL Noto Music font. */
(() => {
'use strict';
const NS='http://www.w3.org/2000/svg';
const letters='CDEFGAB';
const pitch=n=>{const m=/^([A-G])([♭♯♮]?)(-?\d+)$/.exec(n);if(!m)throw new Error('Invalid pitch '+n);return {p:+m[3]*7+letters.indexOf(m[1]),a:m[2],name:n};};
const fromMidi=(p,spelling)=>{const names=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];const n=spelling||names[((p%12)+12)%12];const natural=[0,2,4,5,7,9,11][letters.indexOf(n[0])]+(n[1]==='♯'?1:n[1]==='♭'?-1:0);return n+(4+(p-natural)/12);};
const make=(name,attrs={},parent)=>{const el=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(parent)parent.append(el);return el;};
function staff(host,opts){
 const rows=opts.rows||[{notes:opts.notes||[],clef:opts.clef||'treble'}];
 const units=opts.units||Math.max(1,...rows.map(r=>(r.notes||[]).length));
 const sig=opts.key||[],time=opts.time||null;
 const start=64+sig.length*11+(time?25:0);
 const width=Math.max(220,start+units*(opts.unitWidth||36)+22);
 const height=rows.length*140;
 host.classList.add('score-scroll');host.replaceChildren();
 const svg=make('svg',{viewBox:'0 0 '+width+' '+height,role:'img','aria-label':opts.label||'Staff notation','class':'score-svg',width,height},host);
 const step=(width-start-22)/units;
 const line=(x1,y1,x2,y2,w=1,parent=svg)=>make('line',{x1,y1,x2,y2,stroke:'currentColor','stroke-width':w,'stroke-linecap':'round'},parent);
 const txt=(x,y,t,attrs={})=>{const el=make('text',{x,y,fill:'currentColor',...attrs},svg);el.textContent=t;return el;};
 const glyph=(x,y,t,size=32)=>txt(x,y,t,{'font-family':'VMAMusic','font-size':size,'font-weight':'normal'});
 rows.forEach((row,ri)=>{
  const bottom=ri*140+90,top=bottom-40,base=row.clef==='bass'?18:30;
  const yp=p=>bottom-(p-base)*5;
  for(let i=0;i<5;i++)line(10,bottom-i*10,width-10,bottom-i*10);
  glyph(15,bottom-(row.clef==='bass'?4:0),row.clef==='bass'?'𝄢':'𝄞',40);
  if(row.label)txt(10,ri*140+13,row.label,{'font-size':11,'font-weight':700});
  const accidental=(x,y,a,scale=1)=>glyph(x,y+(a==='♭'?3:4)*scale,a,29*scale);
  sig.forEach((n,i)=>{const q=pitch(n);accidental(48+i*11,yp(q.p),q.a);});
  if(time){const tx=45+sig.length*11+10;txt(tx,top+18,time[0],{'font-size':21,'font-family':'Georgia, serif','font-weight':700,'text-anchor':'middle'});txt(tx,top+38,time[1],{'font-size':21,'font-family':'Georgia, serif','font-weight':700,'text-anchor':'middle'});}
  const ledger=(x,p)=>{for(let i=base-2;i>=p;i-=2)line(x-9,yp(i),x+9,yp(i),1.1);for(let i=base+10;i<=p;i+=2)line(x-9,yp(i),x+9,yp(i),1.1);};
  const head=(x,y,d,scale=1)=>make('ellipse',{cx:x,cy:y,rx:(d===8?7:5.8)*scale,ry:(d===8?4:3.9)*scale,transform:'rotate(-16 '+x+' '+y+')',fill:d>=4?'#ffffff':'currentColor',stroke:'currentColor','stroke-width':1.4*scale},svg);
  let at=0;const beams=[],accState=new Map();
  (row.notes||[]).forEach((raw,i)=>{
   const e=typeof raw==='string'?{n:raw}:Array.isArray(raw)?{n:raw}:raw;
   const x=start+(e.at??at)*step+step/2;
   at+=(opts.timed?e.d||1:1);
   if(!e.n)return;
   const ns=(Array.isArray(e.n)?e.n:[e.n]).map(pitch).sort((a,b)=>a.p-b.p);
   const d=e.d||2,up=e.up??(e.beam!=null||ns.reduce((s,n)=>s+n.p,0)/ns.length<base+4);
   const low=ns[0].p,high=ns[ns.length-1].p;
   ns.forEach((n,j)=>{
    const nx=x+(j>0&&n.p-ns[j-1].p===1?(up?9:-9):0);
    ledger(nx,n.p);head(nx,yp(n.p),d);
    const sign=n.a||(!sig.some(s=>pitch(s).name[0]===n.name[0])&&accState.get(n.p)?'♮':'');if(sign){const prev=ns.slice(0,j).filter(v=>v.a&&n.p-v.p<5).length;accidental(x-17-prev*13,yp(n.p),sign);}accState.set(n.p,n.a);
   });
   const sx=x+(up?5:-5),sy=yp(up?low:high),end=yp(up?high:low)+(up?-30:30);
   if(d<8){if(e.beam!=null)beams.push({group:e.beam,x:sx,y:sy,end,up});else{
     line(sx,sy,sx,end,1.3);
     if(d===1){const dir=up?1:-1;make('path',{d:'M '+sx+' '+end+' q 0 '+(8*dir)+' 9 '+(12*dir)+' q 6 '+(6*dir)+' 0 '+(13*dir),fill:'none',stroke:'currentColor','stroke-width':2.2},svg);}
   }}
   if(d===3||d===6)make('circle',{cx:x+10,cy:yp(high)-((high-base)%2===0?5:0),r:1.7,fill:'currentColor'},svg);
   if(e.grace){
    const g=pitch(e.grace),gx=x-22,gy=yp(g.p);ledger(gx,g.p);head(gx,gy,2,.65);line(gx+3.5,gy,gx+3.5,gy-20,1);
    make('path',{d:'M '+(gx+3.5)+' '+(gy-20)+' q 2 6 7 10 q 4 4 0 7',fill:'none',stroke:'currentColor','stroke-width':1.4},svg);
    if(e.slash)line(gx-3,gy-8,gx+13,gy-16,1.4);
    make('path',{d:'M '+gx+' '+(gy+7)+' Q '+((gx+x)/2)+' '+(Math.max(gy,yp(low))+18)+' '+x+' '+(yp(low)+7),fill:'none',stroke:'currentColor','stroke-width':1},svg);
   }
   const oy=Math.min(top-15,yp(high)-36);
   if(e.orn==='trill')txt(x,oy+3,'tr',{'font-family':'Georgia, serif','font-style':'italic','font-weight':700,'font-size':18,'text-anchor':'middle'});
   if(e.orn==='upper'||e.orn==='lower'){make('path',{d:'M '+(x-14)+' '+oy+' l 4 -4 4 8 4 -8 4 8 4 -8 4 4',stroke:'currentColor','stroke-width':1.7,fill:'none'},svg);if(e.orn==='lower')line(x,oy-9,x,oy+9,1.4);}
   if(e.orn==='turn'||e.orn==='inverted')glyph(x-9,oy+14,e.orn==='turn'?'𝆗':'𝆘',28);
   if(e.label)txt(x,bottom+35,e.label,{'text-anchor':'middle','font-size':11,'font-weight':700});
  });
  for(const g of [...new Set(beams.map(b=>b.group))]){
   const bs=beams.filter(b=>b.group===g),y=Math.min(...bs.map(b=>b.end));bs.forEach(b=>line(b.x,b.y,b.x,y,1.4));line(bs[0].x,y,bs[bs.length-1].x,y,3.5);
  }
  if(opts.bar)line(width-10,top,width-10,bottom,1.5);
 });
 if(rows.length>1)line(10,50,10,(rows.length-1)*140+90,1.5);
 return host;
}
function meter(sig,beats,division){
 return {time:sig.split('/'),bar:true,unitWidth:27,notes:Array.from({length:beats*division},(_,i)=>({n:'G4',d:1,beam:Math.floor(i/division)})),label:sig+' time, '+beats+' groups of '+division+' quavers'};
}
function chordSeq(chords,labels){return {notes:chords.map((n,i)=>({n,d:4,label:labels?.[i]})),unitWidth:65,label:chords.map(x=>x.join(' ')).join(' then ')};}
function texture(voices){return {timed:true,units:voices[0].reduce((s,e)=>s+e[1],0),unitWidth:34,rows:voices.map((v,i)=>({clef:i===1&&v.some(([p])=>Array.isArray(p)?Math.min(...p)<-4:p<-4)?'bass':'treble',label:'Part '+(i+1),notes:v.map(([p,d])=>({n:Array.isArray(p)?p.map(n=>fromMidi(n)):fromMidi(p),d}))})),label:'Aligned musical parts: '+voices.map(v=>v.map(([p,d])=>(Array.isArray(p)?p.map(n=>fromMidi(n)).join('+'):fromMidi(p))+' ('+d+' quaver units)').join(', ')).join('; ')};}
function ornament(kind){return {notes:[{n:'C4',d:4,...(kind==='slash'||kind==='grace'?{grace:kind==='slash'?'B3':'D4',slash:kind==='slash'}:{orn:kind})}],unitWidth:100,label:kind==='slash'?'Slashed B3 grace note before C4':kind==='grace'?'Unslashed D4 grace note before C4':kind+' symbol above C4'};}
function add(parent,opts){const el=document.createElement('div');parent.append(el);return staff(el,opts);}
window.VMAStaff={staff,add,meter,chordSeq,texture,ornament,fromMidi};
document.querySelectorAll('[data-score]').forEach(el=>staff(el,JSON.parse(el.dataset.score)));
})();
