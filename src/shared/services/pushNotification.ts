import { postData } from "@/shared/api/apiClient";
import { apiEndpoint } from "@/shared/constants/apiEndpoint";

/** Cấu hình web công khai của Firebase, không phải khóa bí mật. */
const firebaseConfig = {
  apiKey: "AIzaSyAs4_Jp0yvWNR5lyMzeSI8Er1-0jioOhNo",
  authDomain: "hungvu-9ea50.firebaseapp.com",
  projectId: "hungvu-9ea50",
  storageBucket: "hungvu-9ea50.firebasestorage.app",
  messagingSenderId: "130020328090",
  appId: "1:130020328090:web:f1b96d392f5b26d5725523",
};

/** Khóa công khai ở Firebase Console > Cloud Messaging > Web Push certificates. */
const FIREBASE_VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;
const TOKEN_STORAGE_KEY = "pushToken";

export const isPushSupported = () =>
  Boolean(FIREBASE_VAPID_KEY) &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

/** Lấy token FCM của trình duyệt và gắn với tài khoản đang đăng nhập. */
export const registerPushToken = async (): Promise<boolean> => {
  if (!isPushSupported() || window.Notification.permission !== "granted") return false;

  // Chỉ tải Firebase khi thật sự dùng để không làm nặng lần mở trang đầu.
  const [{ getApps, initializeApp }, { getMessaging, getToken, isSupported }] = await Promise.all([
    import("firebase/app"),
    import("firebase/messaging"),
  ]);
  if (!(await isSupported())) return false;

  // Đăng ký lại là vô hại và báo lỗi ngay nếu không tải được, thay vì chờ mãi.
  await navigator.serviceWorker.register("/sw.js");
  const app = getApps()[0] || initializeApp(firebaseConfig);
  const token = await getToken(getMessaging(app), {
    vapidKey: FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: await navigator.serviceWorker.ready,
  });
  if (!token) return false;

  await postData(apiEndpoint.auth.deviceToken, { token, platform: "web" });
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  return true;
};

/** Trả token đã đăng ký và quên nó, để gửi kèm khi đăng xuất. */
export const takePushToken = (): string | undefined => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY) || undefined;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  return token;
};
