// A stand-in for claude.ai: a private database in memory, the user, and file saving.
export const cloud = `{const rows=window.__db=new Map(JSON.parse(sessionStorage.getItem('db')||'[]')),store=()=>sessionStorage.setItem('db',JSON.stringify([...rows]));window.__reads=0;window.__saved=[];
const snap=d=>({id:d.id,data:()=>Object.freeze(structuredClone(d))});
const query=o=>({where:(k,op,v)=>query({...o,max:v}),orderBy:()=>query(o),limit:n=>query({...o,limit:n}),get:async()=>{__reads++;return{metadata:{fromCache:false},docs:[...rows.values()].filter(r=>o.max===undefined||r.at<=o.max).sort((a,b)=>b.at-a.at||(a.id<b.id?-1:1)).slice(0,o.limit).map(snap)}}});
const db={collection:()=>({...query({}),doc:id=>({set:async r=>{rows.set(id,structuredClone(r));store()},delete:async()=>{rows.delete(id);store()}})})};
window.claude={use:async n=>({db,user:{id:async()=>'u1'},downloads:{save:async f=>{if(window.__refuse)throw{code:__refuse};__saved.push(f);return{status:'saved'}}}})[n]||null}}`;
