self.addEventListener("install", (event) =>
  event.waitUntil(self.skipWaiting()),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("push", (event) => {
  const { body } = event.data.json();
  event.waitUntil(
    self.registration.showNotification("사말아?", {
      body,
      icon: "/samal-192.png",
      tag: "still",
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const [client] = await self.clients.matchAll({ type: "window" });
      if (!client) return self.clients.openWindow("/?check");
      client.postMessage("check");
      await client.focus();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    url.origin !== self.location.origin ||
    url.pathname !== "/share" ||
    event.request.method !== "POST"
  )
    return;
  event.respondWith(
    (async () => {
      try {
        const key = crypto.randomUUID();
        const cache = await caches.open("incoming");
        await cache.put(
          "/incoming/" + key,
          new Response(await event.request.formData()),
        );
        return Response.redirect(url.origin + "/?share=" + key, 303);
      } catch {
        return Response.redirect(url.origin + "/?share=failed", 303);
      }
    })(),
  );
});
