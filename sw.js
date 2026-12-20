var CACHE='osce-v4';
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(['./','./index.html']); }).catch(function(){}));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){ return self.clients.claim(); }));
});
function isHTML(req){
  return req.mode==='navigate' || (req.headers.get('accept')||'').indexOf('text/html')>=0;
}
self.addEventListener('fetch', function(e){
  if(e.request.method!=='GET') return;
  var req=e.request;
  if(isHTML(req)){
    // always try the network first, bypassing the HTTP cache, so a new build shows up immediately
    e.respondWith(
      fetch(req, {cache:'no-store'}).then(function(r){
        var copy=r.clone();
        caches.open(CACHE).then(function(c){ c.put('./index.html', copy); }).catch(function(){});
        return r;
      }).catch(function(){
        return caches.match('./index.html').then(function(m){ return m || caches.match('./'); });
      })
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function(hit){
      return hit || fetch(req).then(function(r){
        var copy=r.clone();
        caches.open(CACHE).then(function(c){ c.put(req, copy); }).catch(function(){});
        return r;
      });
    })
  );
});
