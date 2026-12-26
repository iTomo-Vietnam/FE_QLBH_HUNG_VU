import { useState } from "react";

import { isPushSupported, registerPushToken } from "@/shared/services/pushNotification";
import useSmartNotification from "./useSmartNotification";

/** Bật thông báo đẩy; trình duyệt chỉ cho hỏi quyền khi người dùng bấm nút. */
export const usePushPermission = () => {
  const { notify } = useSmartNotification();
  const [canEnable, setCanEnable] = useState(
    () => isPushSupported() && window.Notification.permission === "default",
  );
  const [enabling, setEnabling] = useState(false);

  const enable = async () => {
    setEnabling(true);
    try {
      const permission = await window.Notification.requestPermission();
      setCanEnable(permission === "default");
      if (permission === "denied") {
        notify("warning", "Trình duyệt đang chặn thông báo, hãy mở lại trong cài đặt trang");
        return;
      }
      if (permission !== "granted") return;
      if (await registerPushToken()) notify("success", "Đã bật thông báo trên thiết bị này");
      else notify("error", "Trình duyệt này không hỗ trợ thông báo đẩy");
    } catch (error) {
      console.error("Không đăng ký được thông báo đẩy", error);
      notify("error", "Chưa bật được thông báo, vui lòng thử lại");
    } finally {
      setEnabling(false);
    }
  };

  return { canEnable, enabling, enable };
};
