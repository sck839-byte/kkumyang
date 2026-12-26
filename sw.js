// 이 앱의 폴더 안에서만 일한다. 같은 주소의 다른 페이지와 그 저장 공간은 건드리지 않는다
const V='kkumyang-29971576',KEEP='kkumyang-keep',SHELL=['./','./bible/','./pray/','./note/','./config.js','./app.c782ce4a04.js','./manifest.webmanifest','./img/icon-192.png','./img/logo.png'];
const base=new URL('./',self.location).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kkumyang-')&&k!==V&&k!==KEEP).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const first=(name,r,e)=>caches.open(name).then(async c=>await c.match(r)||fetch(r).then(x=>{if(x.ok||x.type==='opaque')e.waitUntil(c.put(r,x.clone()));return x}));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(/^(fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net)$/.test(u.hostname))return e.respondWith(first(KEEP,r,e));
  if(!u.href.startsWith(base)||/\.(apk|zip|webm)$|update\.json$/.test(u.pathname))return;
  // 성경 본문과 그림은 바뀌지 않으므로 한 번 받으면 계속 쓴다
  if(/\/bible\/b\/|\/img\//.test(u.pathname))return e.respondWith(first(KEEP,r,e));
  const page=r.mode==='navigate';
  // 화면과 설정은 새것을 먼저 받고, 3초 안에 못 받으면 넣어 둔 것을 쓴다
  if(page||u.pathname.endsWith('/config.js'))return e.respondWith((async()=>{
    const c=await caches.open(V),k=page?new URL('./',u.href).href:'./config.js',net=fetch(r).then(x=>{if(x.ok)e.waitUntil(c.put(k,x.clone()));return x});net.catch(()=>{});
    const old=await c.match(k);if(!old)return net;
    return Promise.race([net.then(x=>x.ok?x:old,()=>old),new Promise(s=>setTimeout(s,3000,old))]);
  })());
  e.respondWith(first(V,r,e));
});
