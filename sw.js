const C='cmn-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const key=u=>{const x=new URL(u);x.search='';x.hash='';return x.href};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.location.origin))return;
 const k=key(r.url),isMenu=k.endsWith('/menu.json');
 if(isMenu){ // réseau d'abord (3 s max), sinon la copie gardée
  e.respondWith((async()=>{const c=await caches.open(C);try{const res=await Promise.race([fetch(r),new Promise((_,j)=>setTimeout(j,3000))]);if(res&&res.ok)c.put(k,res.clone());return res}catch(_){const m=await c.match(k);return m||new Response('{}',{status:404})}})());return}
 // page : copie gardée tout de suite, mise à jour en arrière-plan
 e.respondWith((async()=>{const c=await caches.open(C);const m=await c.match(r.mode==='navigate'?'./index.html':k)||await c.match(k);
  const up=fetch(r).then(res=>{if(res&&res.ok)c.put(r.mode==='navigate'?'./index.html':k,res.clone());return res}).catch(()=>null);
  return m||(await up)||new Response('Hors ligne',{status:503})})())});
