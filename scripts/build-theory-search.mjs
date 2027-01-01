// Regenerate Music Theory search after editing or adding lessons.
// Run from the repository: node scripts/build-theory-search.mjs
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const decode=s=>s.replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt|nbsp|ndash|mdash|rsquo|lsquo|ldquo|rdquo|hellip|flat|sharp);/gi,(all,k)=>{const m={amp:"&",quot:'"',apos:"'",lt:"<",gt:">",nbsp:" ",ndash:"–",mdash:"—",rsquo:"’",lsquo:"‘",ldquo:"“",rdquo:"”",hellip:"…",flat:"♭",sharp:"♯"};if(k[0]==="#"){let n=k[1].toLowerCase()==="x"?parseInt(k.slice(2),16):Number(k.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):all;}return m[k.toLowerCase()]||all;});
const clean=s=>decode(s.replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim();
const norm=s=>s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/♯/g," sharp ").replace(/♭/g," flat ").replace(/[’']/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
function buildIndex(cats,pages){
 const items=[],seen=new Set();
 const add=(cat,path,lesson,title,type,body,anchor="",section="")=>{
   title=title.trim();body=body.trim();if(!title||title.length>200)return;
   let key=[path,norm(title),type,norm(body.slice(0,120))].join("|");if(seen.has(key))return;seen.add(key);
   items.push([cat,path,lesson,title,type,body,anchor,section]);
 };
 for(const c of cats){let title=clean(c.content.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||c.cat);let p=clean(c.content.match(/<section class="hero"[\s\S]*?<p>([\s\S]*?)<\/p>/i)?.[1]||"");add(title,c.cat+"/","",title,"Category",p);}
 for(const p of pages){
   if(!p.content)throw Error("Missing page "+p.cat+"/"+p.href);
   let path=p.cat+"/"+p.href,lesson=clean(p.content.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||""),desc=decode(p.content.match(/<meta name="description" content="([^"]*)"/i)?.[1]||"");
   if(!lesson)throw Error("Missing title "+path);
   add(p.category,path,lesson,lesson,"Lesson",desc);
   const start=p.content.indexOf('<article class="section lesson">');
   const article=start>=0?p.content.slice(start):p.content;
   const sections=[...article.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/gi)];
   for(const sec of sections){
     let heading=clean(sec[2].match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i)?.[1]||"");
     if(/id="(?:practice|quick-check|resources)"/i.test(sec[1])||/^(learning objectives|practice challenge|quick quiz|revision resource|world music complete|further reading|worksheet)$/i.test(heading))continue;
     let html=sec[2].replace(/<(script|style|nav|figure|fieldset|details)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<button\b[^>]*>[\s\S]*?<\/button>/gi," ").replace(/<select\b[^>]*>[\s\S]*?<\/select>/gi," ");
     let marks=[...html.matchAll(/<h[234]\b([^>]*)>([\s\S]*?)<\/h[234]>/gi)];
     if(!marks.length)continue;
     for(let i=0;i<marks.length;i++){
       let m=marks[i],title=clean(m[2]),chunk=html.slice(m.index+m[0].length,i+1<marks.length?marks[i+1].index:html.length),body=clean(chunk),generic=/^(learn|remember|summary|key points|examples|instrument gallery|individual instrument gallery|learning objectives)$/i.test(title),same=norm(title)===norm(lesson);
       let section=generic||same?lesson:title;
       if(!generic&&!same)add(p.category,path,lesson,title,"Subtopic",body.slice(0,8500),title,section);
       else if(body)add(p.category,path,lesson,lesson,"Content",body.slice(0,8500),same?title:"",section);
       // Index each table row separately so a name or definition opens its actual row.
       for(const row of chunk.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
         let cells=[...row[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(x=>clean(x[1]));
         if(cells.length<2||!/<td\b/i.test(row[1])||!cells[0])continue;
         let first=cells[0],second=cells[1],label=first;
         if(/^(dot|horizontal dash|vertical wedge|wedge|arc|slur|stroke|[a-z]{1,3}$)/i.test(first)&&cells.length>=3&&second.length<75)label=first+" — "+second;
         if(!norm(label)||label.length>110)continue;
         add(p.category,path,lesson,label,"Key term",cells.join(" · "),first.length>=3?first:second,section);
       }
       // Bold lead-ins often identify individual definitions.
       for(const para of chunk.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)){
         const lead=para[2].match(/^\s*<(b|strong)\b[^>]*>([\s\S]*?)<\/\1>/i);if(!lead)continue;
         let label=clean(lead[2]).replace(/[:–—]\s*$/,"").trim(),txt=clean(para[2]);if(label.length>=2&&label.length<=110&&txt.length>label.length+5)add(p.category,path,lesson,label,"Key term",txt.slice(0,1000),label,section);
       }
     }
   }
 }
 return items;
}

const base=fileURLToPath(new URL("../learning/music-theory/",import.meta.url));
const catNames=["rudiments","instruments","history","form","styles","science","terms","world-music"];
const cats=catNames.map(cat=>({cat,content:fs.readFileSync(path.join(base,cat,"index.html"),"utf8")}));
const pages=cats.flatMap(({cat,content})=>[...content.matchAll(/<a\b[^>]*class="[^"]*topic-row[^"]*"[^>]*>/gi)].map(m=>{const href=m[0].match(/href="([^"]+)"/)[1];return{cat,href,category:clean(content.match(/<h1>(.*?)<\/h1>/)[1]),content:fs.readFileSync(path.join(base,cat,href,"index.html"),"utf8")};}));
const rows=buildIndex(cats,pages);fs.writeFileSync(path.join(base,"theory-search-index.json"),JSON.stringify(rows));console.log("Indexed "+pages.length+" lessons and "+rows.length+" searchable entries.");
