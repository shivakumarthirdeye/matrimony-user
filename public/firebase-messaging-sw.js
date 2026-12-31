/* Firebase configuration is supplied through the service-worker URL by firebaseMessaging.js. */
// Keep this version in sync with the Firebase SDK used by the web app. Mixing SDK versions
// makes both contexts open Firebase's IndexedDB at different schema versions.
importScripts("https://www.gstatic.com/firebasejs/12.15.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.15.0/firebase-messaging-compat.js");

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const config = Object.fromEntries(new URL(self.location.href).searchParams.entries());
if (config.apiKey && config.projectId && config.messagingSenderId && config.appId) {
  firebase.initializeApp(config);
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const title = payload?.notification?.title || "Shubha Kalyana";
    const options = {
      body: payload?.notification?.body || "You have a new notification.",
      icon: "/favicon.svg",
      badge: "/favicon.svg",
      data: { url: payload?.data?.url || "/" },
    };
    self.registration.showNotification(title, options);
  });
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || "/";
  event.waitUntil((async () => {
    const url = new URL(targetUrl, self.location.origin);
    const clientsList = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const existingClient = clientsList.find((client) => new URL(client.url).origin === url.origin);

    if (existingClient) {
      await existingClient.focus();
      if ("navigate" in existingClient) return existingClient.navigate(url.href);
      return undefined;
    }

    return self.clients.openWindow(url.href);
  })());
});
