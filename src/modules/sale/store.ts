import { createBaseStore } from "@/shared/base/createBaseStore";
import { apiEndpoint } from "@/shared/constants/apiEndpoint";
import { getData, postData } from "@/shared/api/apiClient";
import { buildUrlWithId } from "@/shared/utils/url.util";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@/shared/base/entity";
import { ApiResponse } from "@/shared/interfaces/api";
import { Sale, SaleQuery } from "./model";

/** Các tài khoản có quyền soạn hàng tại cửa hàng đang thao tác. */
export const usePackersQuery = (storeId?: string, enabled = true) =>
  useQuery<ApiResponse<User[]>>({
    queryKey: ["salePackers", storeId],
    queryFn: () => getData<User[]>(apiEndpoint.order.packers),
    enabled: enabled && Boolean(storeId),
  });

export const useSaleStore = createBaseStore<Sale, SaleQuery, {
  pack?: (id: string) => Promise<Sale | undefined>;
  complete?: (id: string) => Promise<void>;
  completeMany?: (ids: string[]) => Promise<void>;
  cancel?: (id: string, reason?: string) => Promise<void>;
  cancelMany?: (ids: string[], reason?: string) => Promise<void>;
}>({
  key: "sales",
  apiUrl: apiEndpoint.order.sale,
  permissionModule: "sale",
  extend: ({ queryClient, notify, onError, onSuccess, can }) => ({
    pack: can("pack")
      ? async (id: string) => {
          try {
            const response = await postData<Sale>(
              buildUrlWithId(apiEndpoint.order.pack, id),
              {},
            );
            queryClient.invalidateQueries({ queryKey: ["sales"] });
            notify("success", "Đã soạn hàng xong, đơn chuyển sang chờ thanh toán");
            onSuccess?.();
            return response.data;
          } catch (error) {
            onError(error);
            throw error;
          }
        }
      : undefined,
    complete: can("complete")
      ? async (id: string) => {
          try {
            await postData(buildUrlWithId(`${apiEndpoint.order.sale}/:id/complete`, id), {});
            queryClient.invalidateQueries({ queryKey: ["sales"] });
            notify("success", "Hoàn thành đơn bán hàng thành công");
            onSuccess?.();
          } catch (error) {
            onError(error);
            throw error;
          }
        }
      : undefined,
    completeMany: can("complete")
      ? async (ids: string[]) => {
          try {
            await Promise.all(
              ids.map((id) =>
                postData(buildUrlWithId(`${apiEndpoint.order.sale}/:id/complete`, id), {}),
              ),
            );
            queryClient.invalidateQueries({ queryKey: ["sales"] });
            notify("success", "Hoàn thành các đơn bán hàng thành công");
            onSuccess?.();
          } catch (error) {
            onError(error);
            throw error;
          }
        }
      : undefined,
    cancel: can("update")
      ? async (id: string, reason?: string) => {
          try {
            await postData(buildUrlWithId(`${apiEndpoint.order.sale}/:id/cancel`, id), { reason });
            queryClient.invalidateQueries({ queryKey: ["sales"] });
            notify("success", "Hủy đơn bán thành công");
            onSuccess?.();
          } catch (error) {
            onError(error);
            throw error;
          }
        }
      : undefined,
    cancelMany: can("update")
      ? async (ids: string[], reason?: string) => {
          try {
            await Promise.all(
              ids.map((id) =>
                postData(buildUrlWithId(`${apiEndpoint.order.sale}/:id/cancel`, id), { reason }),
              ),
            );
            queryClient.invalidateQueries({ queryKey: ["sales"] });
            notify("success", "Hủy các đơn bán hàng thành công");
            onSuccess?.();
          } catch (error) {
            onError(error);
            throw error;
          }
        }
      : undefined,
  }),
});
