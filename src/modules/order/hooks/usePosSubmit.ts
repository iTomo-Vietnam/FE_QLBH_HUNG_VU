import { App } from "antd";
import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import type { Sale } from "@/modules/sale";
import type { CachedOrder, PaymentMode, PosOrderType } from "@/shared/stores/orderCache.slice";
import { addNewCache, removeOrderCache } from "@/shared/stores/orderCache.slice";
import type { PosPayment, PosTotals } from "../components/PosInvoiceInfo";
import { calculateLineVat } from "../lineVat";
import {
  emptyOrder,
  getActivePayments,
  getPaymentSurplus,
  getReceiptAmounts,
} from "../pos.utils";
import { Order, OrderType } from "../order.model";
import { privateRoutesName } from "@/shared/constants/routerName";
import { FundType } from "@/modules/fund/fund.model";

type SaveOrder = (data: Partial<Order>, options?: { onSuccess?: (data?: Sale) => void }) => void;

export interface PosSubmitOptions {
  print?: boolean;
  /** Chỉ kiểm tra dữ liệu, chưa lưu. */
  validateOnly?: boolean;
  /** Thanh toán (hoàn tất) đơn trong cùng lần lưu. */
  completeImmediately?: boolean;
  packerId?: string | null;
  notifyAllPackers?: boolean;
  /** Lưu xong mở luôn màn soạn hàng. */
  openPacking?: boolean;
  onSaved?: () => void;
}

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
  const navigate = useNavigate();
  const { message } = App.useApp();

  return useCallback(
    ({
      print = false,
      validateOnly = false,
      completeImmediately = false,
      packerId = null,
      notifyAllPackers = false,
      openPacking = false,
      onSaved,
    }: PosSubmitOptions = {}): boolean => {
      if (isReadOnlyReturn) return false;
      const linesWithQuantity = (lines: Record<string, any>[]) =>
        lines.filter((line) => {
          const quantity = Number(line.quantity || 0);
          return Number.isFinite(quantity) && quantity > 0;
        });
      const payloadReturnLines = linesWithQuantity(returnLines);
      const payloadExchangeLines = linesWithQuantity(exchangeLines);
      const hasReturnLines = payloadReturnLines.length > 0;
      const hasExchangeLines = payloadExchangeLines.length > 0;

      if (!activeOrder || !currentStore) return false;
      if (type === OrderType.SALE_RETURN && !hasReturnLines) {
        message.error("Vui lòng chọn ít nhất 1 hàng hóa để hoàn trả");
        return false;
      }
      if (type === OrderType.SALE && !hasExchangeLines) return false;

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
        surplusMode: selectedSurplusMode,
        ...data
      } = activeOrder;
      const paymentDue =
        type === OrderType.SALE
          ? totals.totalAmount
          : exchangeTotals.totalAmount - returnTotals.totalAmount;
      const { mode: surplusMode, isBlocked: isSurplusBlocked } = getPaymentSurplus(
        getActivePayments(payments, paymentMode),
        Math.max(0, paymentDue),
        selectedSurplusMode,
        Boolean(activeOrder.partnerId),
      );
      const isPacking = type === OrderType.SALE && mode !== "edit";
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
      // Cửa hàng trả tiền cho khách (đơn trả hàng) thì không có tiền thừa.
      const isCustomerPaying = type === OrderType.SALE || paymentDue > 0;
      if (!print && isCustomerPaying && isSurplusBlocked) {
        message.error("Khách chuyển khoản thừa: chọn khách hàng để ghi nợ hoặc thu đúng số tiền đơn");
        return false;
      }
      if (!print && paymentItems.some((item) => !item.fundId)) {
        message.error("Vui lòng chọn quỹ thanh toán");
        return false;
      }
      if (validateOnly) return true;
      const payload: Partial<Order> = {
        ...(data as Partial<Order>),
        ...(mode === "edit" && sourceId ? { id: sourceId } : { tempId: cacheId }),
        storeId: currentStore.id,
        ...(mode !== "edit" ? { shippingFee: null, shipperId: null, isFreeShipping: true } : {}),
        type: type as Order["type"],
        surplusMode,
        completeImmediately: completeImmediately || undefined,
        ...(isPacking ? { packerId, notifyAllPackers } : {}),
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
          paidAmount: getReceiptAmounts(
            [0, 1].map((index) => ({
              amount:
                paymentMode === "combined" || index === (paymentMode === "bank" ? 1 : 0)
                  ? Number(
                      (paymentMode === "combined" ? payments[index]?.amount : selectedPaymentAmount) ||
                        0,
                    )
                  : 0,
            })),
            Math.max(0, totals.totalAmount),
            surplusMode,
          ).reduce((sum, amount) => sum + amount, 0),
        } as Sale]);
        return true;
      }

      const onSuccess = (savedOrder?: Sale) => {
        dispatch(removeOrderCache(activeOrder.id));
        dispatch(addNewCache({ type, order: emptyOrder(type) }));
        message.success(
          completeImmediately
            ? "Đã thanh toán đơn hàng"
            : mode === "edit"
              ? "Đã cập nhật phiếu"
              : isPacking
                ? "Đã gửi đơn cho kho soạn hàng"
                : "Đã tạo phiếu",
        );
        onSaved?.();
        if (openPacking && savedOrder) {
          navigate(privateRoutesName.salePacking.replace(":id", savedOrder.id));
          return;
        }
        // Đơn bán chỉ thực nhận tiền khi thanh toán, không phải lúc lên đơn.
        const isPaid = type === OrderType.SALE ? completeImmediately : mode !== "edit";
        if (isPaid && savedOrder && hasBankPayment) onTransferPaymentCreated?.(savedOrder);
      };

      if (mode === "edit" && sourceId) orderStore.update?.(payload, { onSuccess });
      else orderStore.create?.(payload, { onSuccess });
      return true;
    },
    [
      activeOrder,
      currentStore,
      dispatch,
      exchangeLines,
      exchangeTotals,
      isReadOnlyReturn,
      message,
      navigate,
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
