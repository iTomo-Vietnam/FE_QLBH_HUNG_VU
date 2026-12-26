import React from "react";
import { FundType } from "@/modules/fund/fund.model";
import { formatMoney } from "@/shared/utils/number.util";
import { DailyOrderSnapshot } from "../dailyReport.model";
import { paymentAmount } from "./dailyReportModal.utils";

interface Props {
  row: DailyOrderSnapshot;
}

export const PaymentDetailContent: React.FC<Props> = ({ row }) => {
  const cash = paymentAmount(row, FundType.CASH);
  const bank = paymentAmount(row, FundType.BANK);
  const bankPayments = row.payments.filter(
    (item) => item.fundSnapshot?.type === FundType.BANK && Number(item.amount || 0) > 0.009,
  );

  return (
    <div className="space-y-0.5 text-xs">
      <div className="flex justify-between gap-4">
        <span>Tiền mặt</span>
        <b>{formatMoney(cash)}</b>
      </div>
      <div className="flex justify-between gap-4">
        <span>Chuyển khoản</span>
        <b>{formatMoney(bank)}</b>
      </div>
      {bankPayments.map((item) => (
        <div key={item.fundId || item.fundSnapshot?.id} className="text-slate-500">
          TK nhận: {item.fundSnapshot?.name || "Chưa xác định"}
        </div>
      ))}
      {Number(row.debtAmount || 0) > 0.009 && (
        <div className="flex justify-between gap-4 text-amber-700">
          <span>Ghi nợ</span>
          <b>{formatMoney(row.debtAmount)}</b>
        </div>
      )}
    </div>
  );
};
