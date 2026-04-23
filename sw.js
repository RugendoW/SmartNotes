self.addEventListener("install", (e) => {
    skipWaiting(); // Activate worker immediately
  e.waitUntil(
    caches.open("static").then((cache) => {
      // List every file your app needs to work
      return cache.addAll(["./", "./style.css", "./script.js"]);
    })
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
