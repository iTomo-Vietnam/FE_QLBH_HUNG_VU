import { App } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FundType } from "@/modules/fund/fund.model";
import { useDailyReportStore } from "../dailyReport.store";
import {
  DailyReport,
  DailyTransferNoteFundSummary,
} from "../dailyReport.model";
import {
  CashFlowSortKey,
  OrderSortKey,
  SortDirection,
} from "./dailyReportModal.types";
import {
  paymentAmount,
  sortCashFlow,
  sortOrders,
} from "./dailyReportModal.utils";

export const useDailyReportData = (open: boolean) => {
  const { message } = App.useApp();
  const [report, setReport] = useState<DailyReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [orderSortBy, setOrderSortBy] = useState<OrderSortKey>("occurredAt");
  const [orderSortDirection, setOrderSortDirection] = useState<SortDirection>("asc");
  const [cashFlowSortBy, setCashFlowSortBy] = useState<CashFlowSortKey>("occurredAt");
  const [cashFlowSortDirection, setCashFlowSortDirection] = useState<SortDirection>("asc");
  const dailyStore = useDailyReportStore({ page: 1, size: 1, isLocked: true });
  const getCurrentRef = useRef(dailyStore.getCurrent);
  const canRead = Boolean(dailyStore.getCurrent);

  useEffect(() => {
    getCurrentRef.current = dailyStore.getCurrent;
  }, [dailyStore.getCurrent]);

  const loadReport = useCallback(async () => {
    const getCurrent = getCurrentRef.current;
    if (!getCurrent) return;
    setLoading(true);
    try {
      setReport(await getCurrent());
    } catch (error) {
      message.error((error as any)?.message || "Không thể tải báo cáo cuối ngày");
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    if (open) void loadReport();
  }, [canRead, open, loadReport]);

  const summary = report?.summary;
  const orders = useMemo(() => report?.orderSnapshots || [], [report?.orderSnapshots]);
  const expenses = useMemo(() => report?.expenseSnapshots || [], [report?.expenseSnapshots]);
  const debtIncome = useMemo(() => report?.debtIncomeSnapshots || [], [report?.debtIncomeSnapshots]);

  const sortedOrders = useMemo(
    () => sortOrders(orders, orderSortBy, orderSortDirection),
    [orders, orderSortBy, orderSortDirection],
  );
  const sortedExpenses = useMemo(
    () => sortCashFlow(expenses, cashFlowSortBy, cashFlowSortDirection),
    [expenses, cashFlowSortBy, cashFlowSortDirection],
  );
  const sortedDebtIncome = useMemo(
    () => sortCashFlow(debtIncome, cashFlowSortBy, cashFlowSortDirection),
    [cashFlowSortBy, cashFlowSortDirection, debtIncome],
  );

  const orderTotals = useMemo(() => {
    const sales = orders.filter((item) => item.type === "sale");
    return {
      saleCash: sales.reduce((sum, item) => sum + paymentAmount(item, FundType.CASH), 0),
      saleBank: sales.reduce((sum, item) => sum + paymentAmount(item, FundType.BANK), 0),
    };
  }, [orders]);

  const transferAccountSummary = useMemo(() => {
    const saved = summary?.transferNotePersonalAmounts;
    if (saved?.length) return saved;

    const byFund = new Map<string, DailyTransferNoteFundSummary>();
    (report?.transferNoteSnapshots || [])
      .filter((item) => item.status === "valid" && item.fundSnapshot?.isPersonal)
      .forEach((item) => {
        const current = byFund.get(item.fundId);
        byFund.set(item.fundId, {
          fundId: item.fundId,
          fundSnapshot: item.fundSnapshot,
          amount: (current?.amount || 0) + Number(item.amount || 0),
        });
      });
    return Array.from(byFund.values());
  }, [report?.transferNoteSnapshots, summary?.transferNotePersonalAmounts]);

  const transferCompanyAmount = useMemo(() => {
    if (summary?.transferNoteCompanyAmount !== undefined) {
      return summary.transferNoteCompanyAmount;
    }
    return (report?.transferNoteSnapshots || [])
      .filter((item) => item.status === "valid" && !item.fundSnapshot?.isPersonal)
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [report?.transferNoteSnapshots, summary?.transferNoteCompanyAmount]);

  const debtCash = summary?.debtIncomeCashAmount || 0;
  const debtBank = summary?.debtIncomeBankAmount || 0;
  const expenseCash = summary?.expenseCashAmount || 0;
  const receivedBank = orderTotals.saleBank + debtBank;
  const actualCash = orderTotals.saleCash + debtCash - expenseCash;
  const validTransferAmount = summary?.transferNoteValidAmount || 0;
  const bankMatched = Math.abs(receivedBank - validTransferAmount) <= 0.01;

  return {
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
  };
};
