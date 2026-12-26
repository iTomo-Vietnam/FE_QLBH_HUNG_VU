import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";

import { Notification } from "@/shared/interfaces/notification";
import { getNotificationTarget } from "@/shared/utils/notificationTarget";
import { useGlobalData } from "./useGlobalData";

/** Mở màn hình liên quan của một thông báo, tự đổi cửa hàng nếu cần. */
export const useOpenNotification = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const { info, permissions, currentStore, allStores, handleSetCurrentStore } = useGlobalData();

  return (item: Notification) => {
    const storePermissions = Object.fromEntries(
      (info?.storeUsers || []).map((storeUser) => [
        storeUser.storeId,
        storeUser.role?.permissions || null,
      ]),
    );
    const target = getNotificationTarget(item, permissions, info?.isAdmin, storePermissions);
    if (!target) return;

    const targetStoreId = target.state?.notification?.storeId;
    if (targetStoreId && targetStoreId !== currentStore?.id) {
      const targetStore =
        allStores.find((store) => store.id === targetStoreId) ||
        info?.storeUsers?.find((storeUser) => storeUser.storeId === targetStoreId)?.store;
      if (!targetStore) return;

      // Keep the current route alive so the notification state can be consumed
      // by the destination page after the store context has been changed.
      handleSetCurrentStore(targetStore, false);
    }

    const targetPath = target.path.split(/[?#]/, 1)[0].replace(/\/$/, "") || "/";
    const currentPath = location.pathname.replace(/\/$/, "") || "/";

    if (targetPath === currentPath) {
      void queryClient.refetchQueries({ type: "active" });
      if (target.state) navigate(target.path, { state: target.state });
      return;
    }

    navigate(target.path, { state: target.state });
  };
};
