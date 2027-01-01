(()=>{
"use strict";
const input=document.getElementById("filter"),results=document.getElementById("theory-results"),grid=document.getElementById("category-grid"),note=document.getElementById("theory-library-note"),count=document.getElementById("theory-result-count"),list=document.getElementById("theory-result-list"),none=document.getElementById("theory-no-results"),more=document.getElementById("theory-more"),clear=document.getElementById("theory-clear"),filter=document.getElementById("theory-category");
if(!input||!results)return;
const normalize=s=>String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/♯/g," sharp ").replace(/♭/g," flat ").replace(/[’']/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const aliases={"staff":"stave","staves":"stave","half note":"minim","quarter note":"crotchet","whole note":"semibreve","eighth note":"quaver","sixteenth note":"semiquaver","thirty second note":"demisemiquaver","maqsam":"maqam","aeolian":"natural minor","theme and variation":"variation form","theme and variations":"variation form","tintal":"teental","dha":"dha"};
const stopWords=new Set(["what","is","are","the","a","an","of","to","in","and","how","does","do","about","meaning","define","explain"]);
let data=null,loading=null,matched=[],limit=20,timer=0,currentQuery="";
const cards=[...grid.querySelectorAll("[data-search]")];
cards.forEach(card=>{let opt=document.createElement("option");opt.value=card.querySelector("h3").textContent;opt.textContent=opt.value;filter.append(opt);});
const tokenMatch=(text,t)=>(" "+text+" ").includes(" "+t+" ")||(t.length>=3&&(" "+text).includes(" "+t))||(t.length>=4&&t.endsWith("s")&&(" "+text).includes(" "+t.slice(0,-1)));
function variants(q){let direct=normalize(q),all=[direct];if(aliases[direct])all.push(aliases[direct]);for(let [a,b] of Object.entries(aliases))if(direct===b)all.push(a);return [...new Set(all)];}
function score(r,queries){
  let best=-1;for(const q of queries){
    let words=q.split(" ").filter(x=>!stopWords.has(x));if(!words.length)words=q.split(" ");
    const t=r.nTitle,b=r.nBody,l=r.nLesson,c=r.nCategory;
    if(!q||!words.every(w=>tokenMatch(t,w)||tokenMatch(b,w)||tokenMatch(l,w)||tokenMatch(normalize(r.section),w)||r.kind==="Category"&&tokenMatch(c,w)))continue;
    let val=0;
    if(t===q)val+=185;else if(t.startsWith(q+" "))val+=130;else if((" "+t+" ").includes(" "+q+" "))val+=105;else if(t.includes(q)&&q.length>=3)val+=65;
    if(words.every(w=>tokenMatch(t,w)))val+=45;
    if((" "+b+" ").includes(" "+q+" "))val+=28;
    if(l===q)val+=12;
    val+=words.reduce((s,w)=>s+(tokenMatch(t,w)?14:tokenMatch(b,w)?5:0),0);
    val+=r.kind==="Lesson"?20:r.kind==="Category"?10:r.kind==="Subtopic"?28:r.kind==="Key term"?8:0;
    if(q.length<=2&&t!==q&&!tokenMatch(t,q))val-=35;
    best=Math.max(best,val);
  }return best;
}
function textNode(parent,tag,cls,str){let node=document.createElement(tag);if(cls)node.className=cls;node.textContent=str;parent.append(node);return node;}
function snippet(r,query){let body=r.body||"",terms=variants(query).flatMap(q=>q.split(" ")).filter(w=>w.length>2&&!stopWords.has(w));if(!body)return "";if(body.length<185)return body;let low=body.toLowerCase(),idx=terms.map(w=>low.indexOf(w)).filter(x=>x>=0).sort((a,b)=>a-b)[0]??0;let start=Math.max(0,idx-68);if(start>0){let space=body.indexOf(" ",start);if(space>=0&&space<idx)start=space+1;}let end=Math.min(body.length,start+205);if(end<body.length){let sp=body.lastIndexOf(" ",end);if(sp>start+100)end=sp;}return (start?"… ":"")+body.slice(start,end)+(end<body.length?" …":"");}
function markText(el,text,query){const qs=variants(query).flatMap(q=>q.split(" ")).filter(w=>w.length>=3&&!stopWords.has(w));if(!qs.length){el.textContent=text;return;}const norm=normalize;let words=text.split(/(\s+)/);for(const word of words){if(qs.some(q=>norm(word).includes(q))){let m=document.createElement("mark");m.textContent=word;el.append(m);}else el.append(document.createTextNode(word));}}
const fragment=t=>encodeURIComponent(t).replace(/-/g,"%2D");
function destination(r){return r.path+(r.anchor&&r.kind!=="Lesson"&&r.kind!=="Category"?"#learn:~:text="+fragment(r.anchor):r.kind==="Content"?"#learn":"");}
function show(){
 list.replaceChildren();none.hidden=true;let total=matched.length;count.textContent=total?total+" match"+(total===1?"":"es")+" · Showing "+Math.min(limit,total):"No matching results";more.hidden=total<=limit;
 if(!total){none.hidden=false;none.textContent="No matches for “"+currentQuery+"”. Try another spelling, a shorter term, or a different category.";return;}
 for(const r of matched.slice(0,limit)){let a=document.createElement("a");a.className="theory-result";a.href=destination(r);
   let main=document.createElement("div");main.className="theory-result-main";a.append(main);
   let path=textNode(main,"div","theory-result-path",r.category+(r.lesson&&r.kind!=="Lesson"?"  ›  "+r.lesson:""));
   let title=textNode(main,"h3","theory-result-title","");markText(title,r.title,currentQuery);
   let badge=textNode(title,"span","theory-result-type",r.kind==="Content"?"Lesson content":r.kind);
   let body=snippet(r,currentQuery);if(body){let p=textNode(main,"p","theory-result-text","");markText(p,body,currentQuery);}
   let arrow=textNode(a,"span","theory-result-arrow","→");arrow.setAttribute("aria-hidden","true");list.append(a);
 }
}
function load(){if(data)return Promise.resolve(data);if(loading)return loading;loading=fetch("theory-search-index.json?v=1").then(r=>{if(!r.ok)throw Error("Search index "+r.status);return r.json();}).then(rows=>{if(!Array.isArray(rows))throw Error("Invalid index");data=rows.map(([category,path,lesson,title,kind,body,anchor,section])=>({category,path,lesson,title,kind,body,anchor,section,nTitle:normalize(title),nBody:normalize(body),nLesson:normalize(lesson),nCategory:normalize(category)}));return data;}).catch(e=>{loading=null;throw e;});return loading;}
function updateUrl(q){try{let url=new URL(location.href);if(q)url.searchParams.set("q",q);else url.searchParams.delete("q");history.replaceState(null,"",url);}catch{}}
async function run(){const raw=input.value.trim();clear.hidden=!raw;grid.hidden=!!raw;note.hidden=!!raw;results.hidden=!raw;
 currentQuery=raw;updateUrl(raw);if(!raw){filter.value="";list.replaceChildren();return;}const q=normalize(raw);if(!q){count.textContent="Enter a word or musical term.";list.replaceChildren();more.hidden=true;none.hidden=true;return;}
 if(!data){count.textContent="Loading the lesson search…";list.replaceChildren();more.hidden=true;none.hidden=true;}
 try{let rows=await load();if(input.value.trim()!==raw)return;let queries=variants(raw);let category=filter.value,ranked=rows.filter(r=>!category||r.category===category).map(r=>({r,s:score(r,queries)})).filter(x=>x.s>=0).sort((a,b)=>b.s-a.s||a.r.title.localeCompare(b.r.title));let seen=new Set();matched=[];for(let {r} of ranked){let title=normalize(r.title.replace(/\(\d{4}[^)]*\)/g,""));let k=r.path+"|"+title;if(seen.has(k))continue;seen.add(k);matched.push(r);}limit=20;show();}
 catch(e){if(input.value.trim()!==raw)return;count.textContent="Search index could not be loaded.";none.hidden=false;none.textContent="Please refresh the page or clear the search to browse all categories.";more.hidden=true;}}
input.addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(run,100);});filter.addEventListener("change",run);clear.addEventListener("click",()=>{input.value="";run();input.focus();});more.addEventListener("click",()=>{limit+=20;show();});let q=new URL(location.href).searchParams.get("q");if(q){input.value=q;run();}
// Load one compact index in the background after the main page is ready.
if("requestIdleCallback" in window)window.requestIdleCallback(()=>load().catch(()=>{}),{timeout:2000});else setTimeout(()=>load().catch(()=>{}),350);
})();