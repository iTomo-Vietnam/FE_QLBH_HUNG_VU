import { Radio } from "antd";
import React from "react";

import { formatMoney } from "@/shared/utils/number.util";
import type { SurplusMode } from "../order.model";
import { getReceiptAmounts } from "../pos.utils";
import type { PosPayment } from "./PosInvoiceInfo";

interface Props {
  payments: PosPayment[];
  paymentDue: number;
  value?: SurplusMode;
  /** Khách lẻ không có công nợ nên chỉ được trả lại tiền thừa. */
  hasPartner: boolean;
  onChange: (value: SurplusMode) => void;
}

/** Lựa chọn xử lý khi khách đưa thừa tiền. */
export const PaymentSurplus: React.FC<Props> = ({
  payments,
  paymentDue,
  value,
  hasPartner,
  onChange,
}) => {
  const paid = payments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const surplus = paid - paymentDue;
  if (surplus <= 0) return null;

  const mode: SurplusMode = hasPartner && value === "debt" ? "debt" : "refund";
  const [cash, bank] = getReceiptAmounts(payments, paymentDue, mode);
  const receipts = [
    bank > 0 && `chuyển khoản ${formatMoney(bank)}`,
    cash > 0 && `tiền mặt ${formatMoney(cash)}`,
  ].filter(Boolean);

  return (
    <div className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm">
      <div className="mb-1 flex items-center justify-between">
        <span>Tiền thừa</span>
        <b>{formatMoney(surplus)}</b>
      </div>
      <Radio.Group
        value={mode}
        onChange={(event) => onChange(event.target.value as SurplusMode)}
        className="flex flex-col gap-1"
      >
        <Radio value="refund">
          Trả khách <b>{formatMoney(surplus)}</b>
        </Radio>
        <Radio value="debt" disabled={!hasPartner}>
          Tính vào công nợ{!hasPartner && " (cần chọn khách hàng)"}
        </Radio>
      </Radio.Group>
      <div className="mt-1 text-xs text-gray-500">
        Phiếu thu: {receipts.join(", ") || "không tạo"}
      </div>
    </div>
  );
};
