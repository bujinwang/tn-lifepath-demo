'use strict';
const base=self.registration.scope;
const prefix='life-companion-'+new URL(base).pathname+'-';
const version=prefix+'b0a815a1d9b6';
const index=new URL('index.html',base).href;
const assets=['index.html','icon-192.png','icon-512.png','manifest.webmanifest'].map(f=>new URL(f,base).href);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
   const files=await Promise.all(assets.map(async url=>{
     const r=await fetch(url,{cache:'reload',redirect:'error'});
     if(!r.ok||r.type!=='basic')throw Error('Static file unavailable');
     if(url===index&&!(await r.clone().text()).includes('id="bottomTabs"'))throw Error('No app shell');
     return r;
   }));
   const cache=await caches.open(version);
   await Promise.all(files.map((r,i)=>cache.put(assets[i],r)));
   await self.skipWaiting();
 })())
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name);
  await self.clients.claim();
 })())
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const target=req.url===base?index:req.url;
 if(!assets.includes(target))return;
 event.respondWith((async()=>{const c=await caches.open(version);return await c.match(target)||fetch(req)})())
});
