import { useRef, useState } from "react";
import { SaleDetailModal } from "@/modules/sale/components/SaleDetailModal";
import { useSaleStore } from "@/modules/sale/store";
import { useSaleReturnStore } from "@/modules/saleReturn/store";
import { PurchaseDetailModal } from "@/modules/purchase/components/PurchaseDetailModal";
import { usePurchaseStore } from "@/modules/purchase/purchase.store";
import type { Purchase } from "@/modules/purchase/purchase.model";
import type { Sale } from "@/modules/sale/model";
import { usePurchaseReturnStore } from "../order.store";
import { Order, OrderType } from "../order.model";

/**
 * Mở modal chi tiết (chỉ xem) của mọi loại đơn theo id.
 * `canOpen` trả về false khi người dùng không có quyền xem loại đơn đó.
 */
export const useOrderDetailModal = () => {
  const [detail, setDetail] = useState<{ type: OrderType; data: Order }>();
  const requestRef = useRef(0);

  const params = { isLocked: true };
  const { getById: getSale } = useSaleStore(params);
  const { getById: getSaleReturn } = useSaleReturnStore(params);
  const { getById: getPurchase } = usePurchaseStore(params);
  const { getById: getPurchaseReturn } = usePurchaseReturnStore(params);

  const canOpen = (type: OrderType) =>
    Boolean(
      {
        [OrderType.SALE]: getSale,
        [OrderType.SALE_RETURN]: getSaleReturn,
        [OrderType.PURCHASE]: getPurchase,
        [OrderType.PURCHASE_RETURN]: getPurchaseReturn,
      }[type],
    );

  const openDetail = ({ id, type }: Pick<Order, "id" | "type">) => {
    const request = ++requestRef.current;
    // Bỏ qua phản hồi cũ nếu người dùng đã bấm sang đơn khác.
    const onSuccess = (data: Order | null) => {
      if (data && request === requestRef.current) setDetail({ type, data });
    };

    if (type === OrderType.SALE) getSale?.(id, { onSuccess });
    else if (type === OrderType.SALE_RETURN) getSaleReturn?.(id, { onSuccess });
    else if (type === OrderType.PURCHASE) getPurchase?.(id, { onSuccess });
    else getPurchaseReturn?.(id, { onSuccess });
  };

  const close = () => {
    requestRef.current++;
    setDetail(undefined);
  };

  const isSaleType = detail?.type === OrderType.SALE || detail?.type === OrderType.SALE_RETURN;
  const detailModal = !detail ? null : isSaleType ? (
    <SaleDetailModal
      open
      data={detail.data as Sale}
      isReturn={detail.type === OrderType.SALE_RETURN}
      onClose={close}
    />
  ) : (
    <PurchaseDetailModal
      open
      data={detail.data as Purchase}
      isPurchaseReturn={detail.type === OrderType.PURCHASE_RETURN}
      onClose={close}
    />
  );

  return { canOpen, openDetail, detailModal };
};
