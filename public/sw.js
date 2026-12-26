self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});


// ✅ Nhận message từ React
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || !data.type) return;

  if (data.type === "SHOW_NOTIFICATION") {
    const { title, options } = data.payload;

    self.registration.showNotification(title, {
      body: options?.body || "",
      icon: "/logo.png",
      // badge: "/logo.svg",
      requireInteraction: true, // ✅ không tự biến mất
      data: options?.url || "/", // ✅ bổ sung để click mở link
    });
  }
});


// ✅ Nhận push từ Firebase Cloud Messaging: { notification: { title, body }, data }
self.addEventListener("push", (event) => {
  if (!event.data) return;

  const { notification = {}, data = {} } = event.data.json();

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      // Đang mở app thì chuông thông báo đã cập nhật qua socket, không báo trùng.
      if (clientList.some((client) => client.focused)) return;

      return self.registration.showNotification(notification.title || "Thông báo", {
        body: notification.body || "",
        icon: "/logo.png",
        tag: data.notificationId,
        data: { notificationId: data.notificationId },
      });
    }),
  );
});


// ✅ Xử lý khi click vào notification
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const { notificationId } = event.notification.data || {};
  // Thông báo do app tự hiện (SHOW_NOTIFICATION) lưu thẳng đường dẫn.
  const url = notificationId
    ? `/?notificationId=${encodeURIComponent(notificationId)}`
    : typeof event.notification.data === "string"
      ? event.notification.data
      : "/";

  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then(async (clientList) => {
      const client = notificationId ? clientList[0] : clientList.find((item) => item.url === url);
      if (!client) return self.clients.openWindow(url);
      await client.focus();
      if (notificationId) client.postMessage({ type: "OPEN_NOTIFICATION", notificationId });
    }),
  );
});
