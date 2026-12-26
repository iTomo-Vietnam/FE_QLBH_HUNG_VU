import { Radio } from "antd";
import React from "react";

import { formatMoney } from "@/shared/utils/number.util";
import type { CachedOrder, PaymentMode } from "@/shared/stores/orderCache.slice";
import type { SurplusMode } from "../order.model";
import { getActivePayments, getPaymentSurplus, getReceiptAmounts } from "../pos.utils";
import type { PosPayment } from "./PosInvoiceInfo";

interface Props {
  payments: PosPayment[];
  paymentMode: PaymentMode;
  paymentDue: number;
  value?: SurplusMode;
  /** Khách lẻ không có công nợ nên không ghi nợ được tiền thừa. */
  hasPartner: boolean;
  updateActive: (values: Partial<CachedOrder>) => void;
}

/**
 * Xử lý khi khách trả thừa. Chỉ tiền mặt: chọn trả lại hoặc ghi nợ. Có chuyển
 * khoản: tự ghi nợ, chọn trả lại thì đưa số tiền về đúng giá trị đơn.
 */
export const PaymentSurplus: React.FC<Props> = ({
  payments,
  paymentMode,
  paymentDue,
  value,
  hasPartner,
  updateActive,
}) => {
  const activePayments = getActivePayments(payments, paymentMode);
  const { surplus, hasBank, mode, isBlocked } = getPaymentSurplus(
    activePayments,
    paymentDue,
    value,
    hasPartner,
  );
  if (!surplus) return null;

  const [cash, bank] = getReceiptAmounts(activePayments, paymentDue, mode);
  const receipts = [
    bank > 0 && `chuyển khoản ${formatMoney(bank)}`,
    cash > 0 && `tiền mặt ${formatMoney(cash)}`,
  ].filter(Boolean);

  const handleChange = (nextMode: SurplusMode) => {
    if (!hasBank || nextMode === "debt") {
      updateActive({ surplusMode: nextMode });
      return;
    }
    const amounts = getReceiptAmounts(activePayments, paymentDue, "refund");
    updateActive({
      incomeExpenses: payments.map((item, index) => ({ ...item, amount: amounts[index] ?? 0 })),
    });
  };

  return (
    <div className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-gray-800">
      <div className="mb-1 flex items-center justify-between">
        <span>Tiền thừa</span>
        <b>{formatMoney(surplus)}</b>
      </div>
      <Radio.Group
        value={isBlocked ? undefined : mode}
        onChange={(event) => handleChange(event.target.value as SurplusMode)}
        className="flex flex-col gap-1"
      >
        <Radio value="refund">
          {hasBank ? (
            <>
              Trả khách, thu đúng <b>{formatMoney(paymentDue) || "0"}</b>
            </>
          ) : (
            <>
              Trả khách <b>{formatMoney(surplus)}</b>
            </>
          )}
        </Radio>
        <Radio value="debt" disabled={!hasPartner}>
          Tính vào công nợ{!hasPartner && " (cần chọn khách hàng)"}
        </Radio>
      </Radio.Group>
      <div className="mt-1 text-xs text-gray-500">
        {isBlocked ? (
          <span className="text-red-600">Chọn khách hàng để ghi nợ hoặc thu đúng số tiền đơn.</span>
        ) : (
          <>Phiếu thu: {receipts.join(", ") || "không tạo"}</>
        )}
        {hasBank && (
          <div>Muốn hoàn phần chuyển dư: thêm món vào đơn rồi lập phiếu chi riêng cho khách.</div>
        )}
      </div>
    </div>
  );
};
