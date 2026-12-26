import { useMemo } from "react";
import { useGlobalData } from "@/shared/hooks";
import { checkAnyModule } from "@/shared/utils";

/**
 * Quyền xem / chỉnh sửa giá của hàng hóa:
 * - Giá bán: có quyền với module bán hàng hoặc hoàn hàng.
 * - Giá vốn (giá nhập): có quyền với module nhập hàng hoặc trả hàng nhập.
 */
export const usePricePermission = () => {
  const { permissions } = useGlobalData();

  return useMemo(
    () => ({
      canSalePrice: checkAnyModule(permissions, ["sale", "saleReturn"]),
      canCostPrice: checkAnyModule(permissions, ["purchase", "purchaseReturn"]),
    }),
    [permissions],
  );
};
