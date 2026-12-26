import React from "react";
import { FundType } from "@/modules/fund/fund.model";
import { DailyOrderSnapshot, DailyReportSummary as DailyReportSummaryModel } from "../dailyReport.model";
import { DailyReportMetricCard } from "./DailyReportMetricCard";
import { DailyReportReconciliationCard } from "./DailyReportReconciliationCard";
import { Highlight } from "./dailyReportModal.types";
import { orderGroupKey } from "./dailyReportModal.utils";

interface Props {
  summary?: DailyReportSummaryModel;
  orders: DailyOrderSnapshot[];
  orderTotals: { saleCash: number; saleBank: number };
  debtCash: number;
  debtBank: number;
  expenseCash: number;
  receivedBank: number;
  actualCash: number;
  bankMatched: boolean;
  highlight: Highlight | null;
  onHighlight: (highlight: Highlight) => void;
  onPaymentFormulaHighlight: (cardKey: string, type: FundType) => void;
  onReconciliationClick: (key: string) => void;
}

export const DailyReportSummary: React.FC<Props> = ({
  summary,
  orders,
  orderTotals,
  debtCash,
  debtBank,
  expenseCash,
  receivedBank,
  actualCash,
  bankMatched,
  highlight,
  onHighlight,
  onPaymentFormulaHighlight,
  onReconciliationClick,
}) => (
  <>
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <DailyReportMetricCard
        label="Tổng ghi nợ (1)"
        value={summary?.orderDebtAmount || 0}
        accent="text-amber-700"
        active={highlight?.cardKey === "order-debt"}
        onClick={() =>
          onHighlight({
            tone: "formula",
            cardKey: "order-debt",
            orderGroups: orders.map(orderGroupKey),
            orderColumn: "debt",
          })
        }
      />
      <DailyReportMetricCard
        label="Thanh toán chuyển khoản (2)"
        value={orderTotals.saleBank}
        accent="text-blue-700"
        active={highlight?.cardKey === "sale-bank"}
        onClick={() => onPaymentFormulaHighlight("sale-bank", FundType.BANK)}
      />
      <DailyReportMetricCard
        label="Thanh toán tiền mặt (4)"
        value={orderTotals.saleCash}
        accent="text-emerald-700"
        active={highlight?.cardKey === "sale-cash"}
        onClick={() => onPaymentFormulaHighlight("sale-cash", FundType.CASH)}
      />
      <DailyReportMetricCard
        label="Tổng doanh thu bán hàng"
        value={(summary?.orderDebtAmount || 0) + orderTotals.saleBank + orderTotals.saleCash}
        accent="text-primary"
        active={highlight?.cardKey === "sale-total"}
        onClick={() =>
          onHighlight({
            tone: "formula",
            cardKey: "sale-total",
            orderGroups: orders.map(orderGroupKey),
            orderColumn: "total",
          })
        }
      />
    </div>

    <div className="grid grid-cols-1 gap-2 xl:grid-cols-2">
      <DailyReportReconciliationCard
        title="Tổng nhận chuyển khoản"
        totalKey="bank-total"
        rows={[
          {
            key: "bank-sales",
            label: "Chuyển khoản bán hàng (2)",
            value: orderTotals.saleBank,
          },
          {
            key: "bank-debt",
            label: "Chuyển khoản cọc hàng & thu nợ (7)",
            value: debtBank,
          },
        ]}
        status={bankMatched ? "Khớp số" : "Lệch số"}
        total={receivedBank}
        statusColor={bankMatched ? "success" : "error"}
        activeKey={highlight?.cardKey}
        onRowClick={onReconciliationClick}
      />
      <DailyReportReconciliationCard
        title="Tổng nhận tiền mặt"
        totalKey="cash-total"
        rows={[
          { key: "cash-sales", label: "Tiền mặt bán hàng (4)", value: orderTotals.saleCash },
          {
            key: "cash-debt",
            label: "Tổng thu nợ & cọc hàng tiền mặt (5)",
            value: debtCash,
          },
          { key: "cash-expense", label: "Tổng chi tiền mặt (6)", value: expenseCash },
        ]}
        status="Khớp số"
        total={actualCash}
        statusColor="success"
        activeKey={highlight?.cardKey}
        onRowClick={onReconciliationClick}
      />
    </div>
  </>
);
