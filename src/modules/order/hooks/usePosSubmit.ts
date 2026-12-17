import { App } from "antd";
import { useCallback } from "react";
import { useDispatch } from "react-redux";

import type { Sale } from "@/modules/sale";
import type { CachedOrder, PaymentMode, PosOrderType } from "@/shared/stores/orderCache.slice";
import { addNewCache, removeOrderCache } from "@/shared/stores/orderCache.slice";
import type { PosPayment, PosTotals } from "../components/PosInvoiceInfo";
import { calculateLineVat } from "../lineVat";
import { emptyOrder } from "../pos.utils";
import { Order, OrderType } from "../order.model";
import { FundType } from "@/modules/fund/fund.model";

type SaveOrder = (data: Partial<Order>, options?: { onSuccess?: (data?: Sale) => void }) => void;

interface Options {
  type: PosOrderType;
  activeOrder?: CachedOrder;
  currentStore?: Order["store"] | null;
  isReadOnlyReturn: boolean;
  returnLines: Record<string, any>[];
  exchangeLines: Record<string, any>[];
  totals: PosTotals;
  returnTotals: PosTotals;
  exchangeTotals: PosTotals;
  payment?: PosPayment;
  payments: PosPayment[];
  paymentMode: PaymentMode;
  orderStore: {
    create?: SaveOrder;
    update?: SaveOrder;
  };
  printSales: (sales: Sale[]) => void;
  onTransferPaymentCreated?: (order: Sale) => void;
}

export const usePosSubmit = ({
  type,
  activeOrder,
  currentStore,
  isReadOnlyReturn,
  returnLines,
  exchangeLines,
  totals,
  returnTotals,
  exchangeTotals,
  payment,
  payments,
  paymentMode,
  orderStore,
  printSales,
  onTransferPaymentCreated,
}: Options) => {
  const dispatch = useDispatch();
  const { message } = App.useApp();

  return useCallback(
    (print = false) => {
      if (isReadOnlyReturn) return;
      const linesWithQuantity = (lines: Record<string, any>[]) =>
        lines.filter((line) => {
          const quantity = Number(line.quantity || 0);
          return Number.isFinite(quantity) && quantity > 0;
        });
      const payloadReturnLines = linesWithQuantity(returnLines);
      const payloadExchangeLines = linesWithQuantity(exchangeLines);
      const hasReturnLines = payloadReturnLines.length > 0;
      const hasExchangeLines = payloadExchangeLines.length > 0;

      if (!activeOrder || !currentStore) return;
      if (type === OrderType.SALE_RETURN && !hasReturnLines) {
        message.error("Vui lòng chọn ít nhất 1 hàng hóa để hoàn trả");
        return;
      }
      if (type === OrderType.SALE && !hasExchangeLines) return;

      const {
        id: cacheId,
        tempId: _tempId,
        label: _label,
        mode,
        sourceId,
        initialOrder: _initialOrder,
        paymentMethod: _paymentMethod,
        paidAmount: _paidAmount,
        paymentMode: _paymentMode,
        ...data
      } = activeOrder;
      const selectedPaymentAmount = Math.max(
        0,
        Number(payment?.amount ?? Math.abs(totals.totalAmount) ?? 0),
      );
      const hasBankPayment =
        paymentMode === "bank"
          ? selectedPaymentAmount > 0 && payments[1]?.fund?.type === FundType.BANK
          : paymentMode === "combined" &&
            Number(payments[1]?.amount || 0) > 0 &&
            payments[1]?.fund?.type === FundType.BANK;
      const paymentItems = payments
        .map((item, index) => ({
          ...(item || {}),
          amount:
            paymentMode === "combined"
              ? Math.max(0, Number(item?.amount || 0))
              : index === (paymentMode === "bank" ? 1 : 0)
                ? selectedPaymentAmount
                : 0,
          partnerId: activeOrder.partnerId || null,
          occurredAt: activeOrder.orderAt,
          description: activeOrder.code
            ? `Thanh toán hóa đơn ${activeOrder.code}`
            : "Thanh toán hóa đơn",
        }))
        .filter((item) => item.amount > 0)
        .map(({ fund, ...item }) => ({ ...item, fundId: item.fundId || null }));
      if (!print && paymentItems.some((item) => !item.fundId)) {
        message.error("Vui lòng chọn quỹ thanh toán");
        return;
      }
      const payload: Partial<Order> = {
        ...(data as Partial<Order>),
        ...(mode === "edit" && sourceId ? { id: sourceId } : { tempId: cacheId }),
        storeId: currentStore.id,
        ...(mode !== "edit" ? { shippingFee: null, shipperId: null, isFreeShipping: true } : {}),
        type: type as Order["type"],
        orderAt: new Date(String(activeOrder.orderAt || new Date().toISOString())),
        ...(type === OrderType.SALE_RETURN
          ? {
              returnDiscountType: (activeOrder.returnDiscountType ||
                activeOrder.discountType) as any,
              returnDiscountValue: activeOrder.returnDiscountValue ?? 0,
              returnTaxType: (activeOrder.returnTaxType || activeOrder.taxType) as any,
              returnTaxValue: activeOrder.returnTaxValue ?? 0,
            }
          : {}),
        grossAmount: type === OrderType.SALE ? totals.grossAmount : exchangeTotals.grossAmount,
        discountAmount:
          type === OrderType.SALE ? totals.discountAmount : exchangeTotals.discountAmount,
        netAmount: type === OrderType.SALE ? totals.netAmount : exchangeTotals.netAmount,
        taxAmount: type === OrderType.SALE ? totals.taxAmount : exchangeTotals.taxAmount,
        totalAmount: type === OrderType.SALE ? totals.totalAmount : exchangeTotals.totalAmount,
        returnGrossAmount: type === OrderType.SALE_RETURN ? returnTotals.grossAmount : 0,
        returnDiscountAmount: type === OrderType.SALE_RETURN ? returnTotals.discountAmount : 0,
        returnNetAmount: type === OrderType.SALE_RETURN ? returnTotals.netAmount : 0,
        returnTaxAmount: type === OrderType.SALE_RETURN ? returnTotals.taxAmount : 0,
        returnTotalAmount: type === OrderType.SALE_RETURN ? returnTotals.totalAmount : 0,
        settlementAmount:
          type === OrderType.SALE
            ? totals.totalAmount
            : exchangeTotals.totalAmount - returnTotals.totalAmount,
        incomeExpenses: paymentItems as any,
        lines: payloadExchangeLines as any,
        returnLines: (type === OrderType.SALE_RETURN ? payloadReturnLines : []) as any,
      };

      if (print && type === OrderType.SALE) {
        const lineAmounts = activeOrder.vatMode === "line"
          ? calculateLineVat(payload.lines || [], activeOrder.discountType, activeOrder.discountValue).amounts
          : undefined;
        printSales([{
          ...payload,
          id: sourceId || cacheId,
          code: mode === "edit" ? activeOrder.code || "" : "",
          store: currentStore,
          lines: payload.lines?.map((line, index) => ({ ...line, ...lineAmounts?.[index] })),
          paidAmount: paymentItems.reduce((sum, item) => sum + item.amount, 0),
        } as Sale]);
        return;
      }

      const onSuccess = (savedOrder?: Sale) => {
        dispatch(removeOrderCache(activeOrder.id));
        dispatch(addNewCache({ type, order: emptyOrder(type) }));
        message.success(mode === "edit" ? "Đã cập nhật phiếu" : "Đã tạo phiếu");
        if (mode !== "edit" && savedOrder && hasBankPayment) {
          onTransferPaymentCreated?.(savedOrder);
        }
      };

      if (mode === "edit" && sourceId) orderStore.update?.(payload, { onSuccess });
      else orderStore.create?.(payload, { onSuccess });
    },
    [
      activeOrder,
      currentStore,
      dispatch,
      exchangeLines,
      exchangeTotals,
      isReadOnlyReturn,
      message,
      orderStore,
      onTransferPaymentCreated,
      payment,
      payments,
      paymentMode,
      printSales,
      returnLines,
      returnTotals,
      totals,
      type,
    ],
  );
};
