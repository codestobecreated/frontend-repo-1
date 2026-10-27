/*
 * Service worker for the installable Founder / Manager / Agent panel apps.
 * It does not cache anything (the panels always need live data); it only
 * makes the panels installable and handles clicks on lead / follow-up notifications.
 */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// Pass-through fetch handler (some browsers still require one before offering "Install").
self.addEventListener("fetch", () => {});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const target = new URL(data.url || self.registration.scope, self.location.origin).href;
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const scope = self.registration.scope;
      const existing = all.find((c) => c.url.startsWith(scope)) || all.find((c) => c.url.startsWith(target));
      if (existing) {
        await existing.focus();
        if (data.lead) existing.postMessage({ type: "open-lead", lead: data.lead });
        return;
      }
      await self.clients.openWindow(target);
    })()
  );
});
