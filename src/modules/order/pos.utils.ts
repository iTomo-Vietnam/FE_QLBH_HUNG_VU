import { DiscountType } from "@/shared/constants/enum";
import { FundType } from "@/modules/fund/fund.model";
import type { Product } from "@/modules/product/product.model";
import type { PosLine } from "./components/OrderLineTable";
import { OrderType, SurplusMode } from "./order.model";
import type { CachedOrder, PaymentMode, PosOrderType } from "@/shared/stores/orderCache.slice";

import { calculateLineVat } from "./lineVat";

export type { PaymentMode };

export const emptyOrder = (type: PosOrderType): Partial<CachedOrder> => ({
  type,
  orderAt: new Date().toISOString(),
  lines: [],
  returnLines: [],
  discountType: DiscountType.AMOUNT,
  discountValue: 0,
  taxType: DiscountType.AMOUNT,
  taxValue: 0,
  returnDiscountType: DiscountType.AMOUNT,
  returnDiscountValue: 0,
  returnTaxType: DiscountType.AMOUNT,
  returnTaxValue: 0,
  vatMode: "order",
  paymentMode: FundType.CASH,
  incomeExpenses: [
    { amount: 0, fundId: null, fund: null },
    { amount: 0, fundId: null, fund: null },
  ],
});

export const getPaymentSlots = (order?: Partial<CachedOrder>) => [
  { ...((order?.incomeExpenses?.[0] || {}) as Record<string, unknown>), amount: Number(order?.incomeExpenses?.[0]?.amount || 0) },
  { ...((order?.incomeExpenses?.[1] || {}) as Record<string, unknown>), amount: Number(order?.incomeExpenses?.[1]?.amount || 0) },
];

export const getPaymentIndex = (mode: PaymentMode): number => (mode === "bank" ? 1 : 0);

/** Trạng thái xử lý của đơn do server quyết định, không phải nội dung người dùng sửa. */
export const ORDER_STATE_FIELDS = [
  "status",
  "packerId",
  "packerSnapshot",
  "packer",
  "packedAt",
  "_actions",
] as const;

/** Các ô tiền đang có hiệu lực theo hình thức thanh toán: [tiền mặt, chuyển khoản]. */
export const getActivePayments = <T extends { amount?: number }>(
  payments: T[],
  mode: PaymentMode,
): T[] =>
  mode === "combined"
    ? payments
    : payments.map((item, index) =>
        index === getPaymentIndex(mode) ? item : { ...item, amount: 0 },
      );

/**
 * Điền lại số tiền khi tổng phải trả thay đổi. Kết hợp: giữ phần chuyển khoản,
 * tiền mặt là phần còn thiếu.
 */
export const autoFillPayments = <T extends { amount?: number }>(
  payments: T[],
  mode: PaymentMode,
  due: number,
): T[] =>
  payments.map((item, index) => {
    if (mode !== "combined")
      return index === getPaymentIndex(mode) ? { ...item, amount: due } : item;
    return index === 0
      ? { ...item, amount: Math.max(0, due - Number(payments[1]?.amount || 0)) }
      : item;
  });

/**
 * Số tiền ghi lên phiếu thu [tiền mặt, chuyển khoản]. Trả lại tiền thừa thì chỉ
 * nhận phần đủ, ưu tiên chuyển khoản; tính vào công nợ thì nhận toàn bộ.
 */
export const getReceiptAmounts = (
  payments: Array<{ amount?: number }>,
  due: number,
  surplusMode: SurplusMode,
): [number, number] => {
  const cash = Math.max(0, Number(payments[0]?.amount || 0));
  const bank = Math.max(0, Number(payments[1]?.amount || 0));
  if (surplusMode === "debt") return [cash, bank];
  const bankReceipt = Math.min(bank, due);
  return [Math.min(cash, due - bankReceipt), bankReceipt];
};

/**
 * Tiền khách trả thừa và cách xử lý. Có chuyển khoản thì phần thừa luôn ghi nợ,
 * vì tiền đã vào quỹ ngân hàng; khách lẻ không có công nợ nên bị chặn.
 */
export const getPaymentSurplus = (
  activePayments: Array<{ amount?: number }>,
  due: number,
  selectedMode: SurplusMode | undefined,
  hasPartner: boolean,
): { surplus: number; hasBank: boolean; mode: SurplusMode; isBlocked: boolean } => {
  const paid = activePayments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  // Lệch dưới 1 đồng là do làm tròn, không phải tiền thừa.
  const surplus = paid - due >= 1 ? paid - due : 0;
  const hasBank = Number(activePayments[1]?.amount || 0) > 0;
  const isBankSurplus = surplus > 0 && hasBank;
  const wantsDebt = isBankSurplus || selectedMode === "debt";

  return {
    surplus,
    hasBank,
    mode: hasPartner && wantsDebt ? "debt" : "refund",
    isBlocked: isBankSurplus && !hasPartner,
  };
};

const CACHE_META_FIELDS = new Set(["id", "tempId", "label", "mode", "sourceId", "initialOrder", ...ORDER_STATE_FIELDS]);

const comparableCacheData = (cache: Partial<CachedOrder>) =>
  Object.fromEntries(Object.entries(cache).filter(([key]) => !CACHE_META_FIELDS.has(key)));

export const hasCacheChanges = (cache: CachedOrder): boolean => {
  const lines = cache.type === OrderType.SALE_RETURN ? cache.returnLines : cache.lines;

  if (cache.mode === "create") return Boolean(lines?.length);
  if (!cache.initialOrder) return Boolean(lines?.length || cache.returnLines?.length);

  return (
    JSON.stringify(comparableCacheData(cache)) !==
    JSON.stringify(comparableCacheData(cache.initialOrder))
  );
};

export const getProductPrice = (product: Product) => Number(product.salePrice ?? 0);

export const cellText = (value: unknown): string => {
  if (value == null) return "";
  if (typeof value === "object" && value && "richText" in value) {
    const richText = (value as { richText?: Array<{ text?: string }> }).richText || [];
    return richText
      .map((item) => item.text || "")
      .join("")
      .trim();
  }
  return String(value).trim();
};

export const cellNumber = (value: unknown) => {
  const number = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(number) ? number : 0;
};

export const getLinesGrossAmount = (lines?: Array<{ quantity?: number; unitPrice?: number }>) =>
  (lines || []).reduce(
    (total, line) => total + Number(line.quantity || 0) * Number(line.unitPrice || 0),
    0,
  );

export const getAllocatedReturnValue = (
  type: DiscountType | undefined,
  value: number | null | undefined,
  returnedGrossAmount: number,
  sourceGrossAmount: number,
) => {
  const sourceValue = Math.max(0, Number(value || 0));
  if (type === DiscountType.PERCENT) return sourceValue;
  if (sourceGrossAmount <= 0 || returnedGrossAmount <= 0) return 0;
  return Math.round((sourceValue * returnedGrossAmount) / sourceGrossAmount);
};

export const calculateTotals = (lines: PosLine[], order: CachedOrder) => {
  // Đơn đã lưu có thể có phí vận chuyển trước khi ẩn chức năng trên POS.
  const shippingAmount = order.mode === "edit" && order.isFreeShipping === false
    ? Math.max(0, Number(order.shippingFee || 0)) : 0;
  if (order.vatMode === "line") {
    const totals = calculateLineVat(lines, order.discountType, order.discountValue);
    return { ...totals, totalAmount: totals.totalAmount + shippingAmount };
  }
  const grossAmount = lines.reduce(
    (total, line) => total + Number(line.quantity || 0) * Number(line.unitPrice || 0),
    0,
  );
  const discountValue = Math.max(0, Number(order.discountValue || 0));
  const discountAmount =
    order.discountType === DiscountType.PERCENT
      ? Math.min(grossAmount, (grossAmount * discountValue) / 100)
      : Math.min(grossAmount, discountValue);
  const netAmount = Math.max(0, grossAmount - discountAmount);
  const taxValue = Math.max(0, Number(order.taxValue || 0));
  const taxAmount =
    order.taxType === DiscountType.PERCENT ? (netAmount * taxValue) / 100 : taxValue;


  return {
    grossAmount,
    discountAmount,
    netAmount,
    taxAmount,
    totalAmount: netAmount + taxAmount + shippingAmount,
  };
};
