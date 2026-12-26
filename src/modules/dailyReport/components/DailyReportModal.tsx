import React, { useCallback, useEffect, useRef, useState } from "react";
import { Modal, Tag, App } from "antd";
import { FundType } from "@/modules/fund/fund.model";
import { TransferNote } from "@/modules/transferNote/transferNote.model";
import { DailyOrderSnapshot } from "../dailyReport.model";
import { DailyReportCashFlowTable } from "./DailyReportCashFlowTable";
import { DailyReportOrdersTable } from "./DailyReportOrdersTable";
import { DailyReportSummary } from "./DailyReportSummary";
import { DailyReportTransferPanel } from "./DailyReportTransferPanel";
import { PaymentDetailModal } from "./PaymentDetailModal";
import { DailyReportModalProps, Highlight, ReportRowRefs } from "./dailyReportModal.types";
import {
  cashFlowKey,
  hasPayment,
  incomeExpenseAmount,
  isCombinedOrder,
  orderGroupKey,
  paymentRowKey,
} from "./dailyReportModal.utils";
import { useDailyReportData } from "./useDailyReportData";

export const DailyReportModal: React.FC<DailyReportModalProps> = ({ open, onClose }) => {
  const { message } = App.useApp();
  const {
    report,
    loading,
    loadReport,
    summary,
    orders,
    expenses,
    debtIncome,
    sortedOrders,
    sortedExpenses,
    sortedDebtIncome,
    orderSortBy,
    setOrderSortBy,
    orderSortDirection,
    setOrderSortDirection,
    cashFlowSortBy,
    setCashFlowSortBy,
    cashFlowSortDirection,
    setCashFlowSortDirection,
    orderTotals,
    transferAccountSummary,
    transferCompanyAmount,
    debtCash,
    debtBank,
    expenseCash,
    receivedBank,
    actualCash,
    bankMatched,
  } = useDailyReportData(open);
  const [highlight, setHighlight] = useState<Highlight | null>(null);
  const [paymentDetailRow, setPaymentDetailRow] = useState<DailyOrderSnapshot | null>(null);
  const rowRefs = useRef<ReportRowRefs>({});

  useEffect(() => {
    const clearHighlightOutsideControls = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest("[data-highlight-control]")) setHighlight(null);
    };
    document.addEventListener("mousedown", clearHighlightOutsideControls);
    return () => document.removeEventListener("mousedown", clearHighlightOutsideControls);
  }, []);

  const orderGroupsForPayment = (type: FundType, rowsToCheck: DailyOrderSnapshot[] = orders) =>
    rowsToCheck.filter((row) => hasPayment(row, type)).map(orderGroupKey);

  const cashFlowKeysForPayment = (
    rowsToCheck: typeof expenses,
    type: FundType,
    kind: "expense" | "debt",
  ) =>
    rowsToCheck
      .filter((row) => incomeExpenseAmount(row, type) > 0.009)
      .map((row) => cashFlowKey(kind, row));

  const setPaymentFormulaHighlight = (cardKey: string, type: FundType) => {
    setHighlight({
      tone: "formula",
      cardKey,
      orderGroups: orderGroupsForPayment(
        type,
        orders.filter((row) => row.type === "sale"),
      ),
      paymentType: type,
    });
  };

  const handleReconciliationClick = (key: string) => {
    const common = { tone: "formula" as const, cardKey: key };
    switch (key) {
      case "bank-sales":
        setHighlight({
          ...common,
          orderGroups: orderGroupsForPayment(
            FundType.BANK,
            orders.filter((row) => row.type === "sale"),
          ),
          paymentType: FundType.BANK,
        });
        break;
      case "bank-debt":
        setHighlight({
          ...common,
          cashFlowKeys: cashFlowKeysForPayment(debtIncome, FundType.BANK, "debt"),
          cashFlowColumn: "bank",
        });
        break;
      case "bank-total":
        setHighlight({
          ...common,
          orderGroups: orderGroupsForPayment(
            FundType.BANK,
            orders.filter((row) => row.type === "sale"),
          ),
          paymentType: FundType.BANK,
          cashFlowKeys: cashFlowKeysForPayment(debtIncome, FundType.BANK, "debt"),
          cashFlowColumn: "bank",
        });
        break;
      case "cash-sales":
        setPaymentFormulaHighlight(key, FundType.CASH);
        break;
      case "cash-debt":
        setHighlight({
          ...common,
          cashFlowKeys: cashFlowKeysForPayment(debtIncome, FundType.CASH, "debt"),
          cashFlowColumn: "cash",
        });
        break;
      case "cash-expense":
        setHighlight({
          ...common,
          cashFlowKeys: cashFlowKeysForPayment(expenses, FundType.CASH, "expense"),
          cashFlowColumn: "cash",
        });
        break;
      case "cash-total":
        setHighlight({
          ...common,
          orderGroups: orderGroupsForPayment(
            FundType.CASH,
            orders.filter((row) => row.type === "sale"),
          ),
          paymentType: FundType.CASH,
          cashFlowKeys: [
            ...cashFlowKeysForPayment(debtIncome, FundType.CASH, "debt"),
            ...cashFlowKeysForPayment(expenses, FundType.CASH, "expense"),
          ],
          cashFlowColumn: "cash",
        });
        break;
      default:
        setHighlight(null);
    }
  };

  const handleReferenceCodeClick = useCallback(
    (record: TransferNote) => {
      if (!report) return;
      const order = report.orderSnapshots.find((item) => item.code === record.referenceCode);
      const expense = report.expenseSnapshots.find((item) => item.code === record.referenceCode);
      const debt = report.debtIncomeSnapshots.find((item) => item.code === record.referenceCode);
      const target = order
        ? {
            scrollKey: orderGroupKey(order),
            rowKeys: isCombinedOrder(order)
              ? [paymentRowKey(order, FundType.CASH), paymentRowKey(order, FundType.BANK)]
              : [orderGroupKey(order)],
          }
        : expense
          ? {
              scrollKey: cashFlowKey("expense", expense),
              rowKeys: [cashFlowKey("expense", expense)],
            }
          : debt
            ? { scrollKey: cashFlowKey("debt", debt), rowKeys: [cashFlowKey("debt", debt)] }
            : null;

      const tone = record.status === "valid" ? "valid" : "invalid";
      if (!target) {
        message.error(`Không tìm thấy phiếu tương ứng với mã ${record.referenceCode}`);
        if (record.invalidReason) message.warning(record.invalidReason);
        return;
      }
      if (record.status !== "valid" && record.invalidReason) {
        message.warning(record.invalidReason);
      }
      setHighlight({ tone, rowKeys: target.rowKeys });
      window.requestAnimationFrame(() => {
        rowRefs.current[target.scrollKey]?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    },
    [message, report],
  );

  return (
    <Modal
      open={open}
      title="Báo cáo cuối ngày"
      onCancel={onClose}
      destroyOnClose
      maskClosable={false}
      centered
      width="calc(100vw - 16px)"
      className="fullscreen-modal"
      footer={null}
    >
      <div className="flex h-full min-h-0 flex-col overflow-hidden">
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto pr-1 xl:grid-cols-[minmax(0,3fr)_minmax(460px,2fr)] 2xl:overflow-hidden">
          <section className="flex min-h-[600px] min-w-0 flex-col">
            <div className="mb-2 flex shrink-0 items-center justify-between gap-2 px-1">
              <div>
                <h3 className="font-semibold text-slate-800">Theo dõi báo cáo</h3>
                <p className="text-xs text-slate-500">Hóa đơn và thu chi trong ngày</p>
              </div>
              <Tag color="blue">{summary?.orderCount || orders.length} hóa đơn</Tag>
            </div>

            <div className="min-h-0 flex-1 space-y-3 p-1 overflow-y-auto scrollbar-hide">
              <DailyReportSummary
                summary={summary}
                orders={orders}
                orderTotals={orderTotals}
                debtCash={debtCash}
                debtBank={debtBank}
                expenseCash={expenseCash}
                receivedBank={receivedBank}
                actualCash={actualCash}
                bankMatched={bankMatched}
                highlight={highlight}
                onHighlight={setHighlight}
                onPaymentFormulaHighlight={setPaymentFormulaHighlight}
                onReconciliationClick={handleReconciliationClick}
              />
              <DailyReportOrdersTable
                rows={sortedOrders}
                summary={summary}
                loading={loading}
                sortBy={orderSortBy}
                sortDirection={orderSortDirection}
                highlight={highlight}
                rowRefs={rowRefs}
                onSortByChange={(value) => setOrderSortBy(value as typeof orderSortBy)}
                onSortDirectionChange={() =>
                  setOrderSortDirection((value) => (value === "asc" ? "desc" : "asc"))
                }
                onOpenPaymentDetail={setPaymentDetailRow}
              />
              <DailyReportCashFlowTable
                expenses={sortedExpenses}
                debtIncome={sortedDebtIncome}
                summary={summary}
                sortBy={cashFlowSortBy}
                sortDirection={cashFlowSortDirection}
                highlight={highlight}
                rowRefs={rowRefs}
                onSortByChange={(value) => setCashFlowSortBy(value as typeof cashFlowSortBy)}
                onSortDirectionChange={() =>
                  setCashFlowSortDirection((value) => (value === "asc" ? "desc" : "asc"))
                }
              />
            </div>
          </section>

          <DailyReportTransferPanel
            report={report}
            transferAccountSummary={transferAccountSummary}
            transferCompanyAmount={transferCompanyAmount}
            onReferenceCodeClick={handleReferenceCodeClick}
            onChanged={loadReport}
          />
        </div>
      </div>

      <PaymentDetailModal row={paymentDetailRow} onClose={() => setPaymentDetailRow(null)} />
    </Modal>
  );
};
