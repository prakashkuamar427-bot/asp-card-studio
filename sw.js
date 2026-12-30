// ASP Card Studio: keeps the site on this computer so it opens fast and the big file downloads only once.
const CACHE="asp-2";
const LIBS=["pdf.min.js","pdf.worker.min.js","jspdf.umd.min.js","asp-bg.js?v=2","manifest.webmanifest","config.js","app-192.png"];
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);
 await Promise.all(["./","index.html",...LIBS].map(async u=>{try{if(await c.match(u))return;const r=await fetch(u,{cache:"no-cache"});if(r.ok)await c.put(u,r)}catch{}}));await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("asp-")&&k!==CACHE)await caches.delete(k);await clients.claim()})()));
// these two headers let the background remover use several processor cores
function isolate(r){if(r.type==="opaque"||r.status===0)return r;const h=new Headers(r.headers);h.set("Cross-Origin-Opener-Policy","same-origin");h.set("Cross-Origin-Embedder-Policy","credentialless");return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h})}
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);
 if(q.method!=="GET"||u.origin!==location.origin)return;
 // the big file and the libraries never change for a given address; the page itself is checked for updates first
 const fixed=/(asp-bg|\.min)\.js$|\.png$/.test(u.pathname);
 e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(q,{ignoreVary:true});
  if(fixed&&hit)return isolate(hit);
  try{const r=await fetch(fixed?q:q.url,fixed?undefined:{cache:"no-cache",credentials:"same-origin"});if(r.ok)e.waitUntil(c.put(q,r.clone()));return isolate(r)}
  catch(err){if(hit)return isolate(hit);throw err}})())});
