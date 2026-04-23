self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open("static").then((cache) => {
      // List every file your app needs to work
      return cache.addAll(["./", "./style.css", "./script.js"]);
    })
  );
});

self.addEventListener("fetch", (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => {
      return response || fetch(e.request);
    })
  );
});
