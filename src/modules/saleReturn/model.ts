import { ApiRequestQuery } from "@/shared/interfaces/api";
import { BaseOrderStatuses, Order, OrderStatus, OrderType } from "@/modules/order/order.model";
import { Partner } from "@/modules/partner/partner.model";

export { OrderStatus, OrderType };

export interface SaleReturn extends Order {}

export interface SaleReturnQuery extends ApiRequestQuery {
  type?: string;
  statuses?: OrderStatus[];
  customerIds?: string[];
  creatorIds?: string[];
  completerIds?: string[];
  shipperIds?: string[];
  productIds?: string[];
  fundIds?: string[];
  orderAtGte?: string;
  orderAtLte?: string;
  occurredAtGte?: string;
  occurredAtLte?: string;
  grossAmountGte?: number;
  grossAmountLte?: number;
  discountAmountGte?: number;
  discountAmountLte?: number;
  totalAmountGte?: number;
  totalAmountLte?: number;
}

export const saleReturnStatusMap: Record<OrderStatus, string> = {
  [OrderStatus.PENDING_PACKING]: "Chờ soạn",
  [OrderStatus.DRAFT]: "Phiếu tạm",
  [OrderStatus.COMPLETED]: "Đã HT",
  [OrderStatus.CANCELED]: "Đã hủy",
};

export const saleReturnStatusItems = BaseOrderStatuses.map((value) => ({
  key: value,
  label: saleReturnStatusMap[value],
}));
