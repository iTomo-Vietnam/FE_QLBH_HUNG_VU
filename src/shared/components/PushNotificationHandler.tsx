import { useEffect, useRef, useState } from "react";

import { getData, postData } from "@/shared/api/apiClient";
import { apiEndpoint } from "@/shared/constants/apiEndpoint";
import { useGlobalData } from "@/shared/hooks/useGlobalData";
import { useOpenNotification } from "@/shared/hooks/useOpenNotification";
import type { Notification } from "@/shared/interfaces/notification";
import { registerPushToken } from "@/shared/services/pushNotification";
import { useQueryClient } from "@tanstack/react-query";

const NOTIFICATION_PARAM = "notificationId";

/** Đọc trước khi router chuyển trang (vd về màn đăng nhập) làm mất tham số. */
const takeInitialNotificationId = () => {
  const url = new URL(window.location.href);
  const id = url.searchParams.get(NOTIFICATION_PARAM);
  if (!id) return null;
  url.searchParams.delete(NOTIFICATION_PARAM);
  window.history.replaceState(window.history.state, "", url);
  return id;
};
const initialNotificationId = takeInitialNotificationId();

/** Đăng ký thiết bị nhận thông báo đẩy và mở đúng phiếu khi bấm vào thông báo. */
export const PushNotificationHandler: React.FC = () => {
  const { info } = useGlobalData();
  const openNotification = useOpenNotification();
  const queryClient = useQueryClient();
  const [pendingId, setPendingId] = useState<string | null>(initialNotificationId);
  const openRef = useRef(openNotification);
  openRef.current = openNotification;

  useEffect(() => {
    if (!info?.id) return;
    registerPushToken().catch((error) => console.error("Không đăng ký được thông báo đẩy", error));
  }, [info?.id]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "OPEN_NOTIFICATION") setPendingId(event.data.notificationId);
    };
    navigator.serviceWorker.addEventListener("message", handleMessage);
    return () => navigator.serviceWorker.removeEventListener("message", handleMessage);
  }, []);

  useEffect(() => {
    if (!info?.id || !pendingId) return;
    setPendingId(null);
    const url = `${apiEndpoint.auth.notification.base}/${encodeURIComponent(pendingId)}`;
    getData<Notification>(url)
      .then(async ({ data }) => {
        if (!data) return;
        openRef.current(data);
        if (data.isRead) return;
        await postData(`${url}/mark-as-read`, {});
        await queryClient.invalidateQueries({ queryKey: ["notification"] });
      })
      .catch((error) => console.error("Không mở được thông báo", error));
  }, [info?.id, pendingId, queryClient]);

  return null;
};
