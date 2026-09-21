import React from "react";
import { FundType } from "@/modules/fund/fund.model";
import { formatMoney } from "@/shared/utils/number.util";
import { DailyIncomeExpenseSnapshot, DailyReportSummary } from "../dailyReport.model";
import { DailyReportSortControl } from "./DailyReportSortControl";
import {
  CashFlowKind,
  CashFlowSortKey,
  Highlight,
  ReportRowRefs,
  SortDirection,
} from "./dailyReportModal.types";
import {
  cashFlowCellHighlightClass,
  cashFlowKey,
  cashFlowSortOptions,
  incomeExpenseAmount,
  moneyOrEmpty,
  rowHighlightClass,
  shortTime,
} from "./dailyReportModal.utils";

interface Props {
  expenses: DailyIncomeExpenseSnapshot[];
  debtIncome: DailyIncomeExpenseSnapshot[];
  summary?: DailyReportSummary;
  sortBy: CashFlowSortKey;
  sortDirection: SortDirection;
  highlight: Highlight | null;
  rowRefs: React.MutableRefObject<ReportRowRefs>;
  onSortByChange: (value: string) => void;
  onSortDirectionChange: () => void;
}

export const DailyReportCashFlowTable: React.FC<Props> = ({
  expenses,
  debtIncome,
  summary,
  sortBy,
  sortDirection,
  highlight,
  rowRefs,
  onSortByChange,
  onSortDirectionChange,
}) => {
  const renderIncomeExpenseRow = (row: DailyIncomeExpenseSnapshot, kind: CashFlowKind) => {
    const key = cashFlowKey(kind, row);
    return (
      <tr
        key={key}
        ref={(node) => {
          rowRefs.current[key] = node;
        }}
        className={`border-b border-slate-100 transition-colors ${rowHighlightClass(highlight, key)}`}
      >
        <td
          className={`whitespace-nowrap px-1 py-1 ${cashFlowCellHighlightClass(key, "amount", highlight)}`}
        >
          {shortTime(row.occurredAt)}
        </td>
        <td
          className={`px-1 py-1 font-mono font-medium ${cashFlowCellHighlightClass(key, "amount", highlight)}`}
        >
          {row.code}
        </td>
        <td
          className={`max-w-[190px] truncate px-1 py-1 ${cashFlowCellHighlightClass(key, "amount", highlight)}`}
          title={
            kind === "expense" ? row.categoryName || row.description || "" : row.partnerName || ""
          }
        >
          {kind === "expense"
            ? row.categoryName || row.description || "—"
            : row.partnerName || "Khách lẻ"}
        </td>
        <td
          className={`px-1 py-1 text-right ${cashFlowCellHighlightClass(key, "cash", highlight)}`}
        >
          {moneyOrEmpty(incomeExpenseAmount(row, FundType.CASH))}
        </td>
        <td
          className={`px-1 py-1 text-right ${cashFlowCellHighlightClass(key, "bank", highlight)}`}
        >
          {moneyOrEmpty(incomeExpenseAmount(row, FundType.BANK))}
        </td>
        <td
          className={`max-w-[180px] truncate px-1 py-1 ${cashFlowCellHighlightClass(key, "amount", highlight)}`}
          title={row.note || row.description || ""}
        >
          {row.note || row.description || (kind === "debt" ? "Thu công nợ" : "—")}
        </td>
        <td
          className={`max-w-[160px] truncate px-1 py-1 ${cashFlowCellHighlightClass(key, "amount", highlight)}`}
          title={row.fundSnapshot?.name || ""}
        >
          {row.fundSnapshot?.name || "—"}
        </td>
      </tr>
    );
  };

  return (
    <div className="overflow-hidden border-y border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-1.5 py-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-800">Thống kê thu chi</h4>
          <p className="text-[11px] text-slate-500">Chi khác và thu công nợ</p>
        </div>
        <DailyReportSortControl
          value={sortBy}
          direction={sortDirection}
          options={cashFlowSortOptions}
          onChange={onSortByChange}
          onDirectionChange={onSortDirectionChange}
        />
      </div>
      <div className="max-h-[min(42vh,480px)] overflow-auto">
        <table className="min-w-[900px] w-full border-collapse text-xs">
          <colgroup>
            <col className="w-20" />
            <col className="w-28" />
            <col className="min-w-40 max-w-64" />
            <col className="w-28" />
            <col className="w-28" />
            <col className="min-w-40 max-w-64" />
            <col className="min-w-40 max-w-64" />
          </colgroup>
          <tbody>
            <tr className="border-b border-slate-200 bg-blue-50 font-semibold text-blue-900">
              <td colSpan={7} className="px-1 py-2 text-center">
                Thống kê phiếu chi khác
              </td>
            </tr>
            <tr className="border-b bg-slate-100 text-left text-slate-600">
              <td className="px-1 py-2 text-xs uppercase font-semibold">Giờ</td>
              <td className="px-1 py-2 text-xs uppercase font-semibold">Mã chứng từ</td>
              <td className="px-1 py-2 text-xs uppercase font-semibold">Danh mục chi phí</td>
              <td className="px-1 py-2 text-right text-xs uppercase font-semibold">Tiền mặt</td>
              <td className="px-1 py-2 text-right text-xs uppercase font-semibold">Chuyển khoản</td>
              <td className="px-1 py-2 text-xs uppercase font-semibold">Ghi chú</td>
              <td className="px-1 py-2 text-xs uppercase font-semibold">Tài khoản nhận</td>
            </tr>
            {expenses.map((row) => renderIncomeExpenseRow(row, "expense"))}
            {!expenses.length && (
              <tr className="border-b">
                <td colSpan={7} className="px-1 py-2 text-center text-slate-400">
                  Không có phiếu chi khác
                </td>
              </tr>
            )}
            <tr className="border-b bg-slate-50 font-semibold">
              <td colSpan={3} className="px-1 py-2">
                Tổng chi khác
              </td>
              <td className="px-1 py-2 text-right">
                {formatMoney(summary?.expenseCashAmount || 0)}
              </td>
              <td className="px-1 py-2 text-right">
                {formatMoney(summary?.expenseBankAmount || 0)}
              </td>
              <td colSpan={2} className="px-1 py-2 text-right">
                {formatMoney(summary?.expenseTotalAmount || 0)}
              </td>
            </tr>
            <tr className="bg-blue-50 font-semibold text-blue-900">
              <td colSpan={7} className="px-1 py-2 text-center border-b border-slate-200">
                Thống kê phiếu thu công nợ
              </td>
            </tr>
            <tr className="border-b bg-slate-100 text-left text-slate-600">
              <td className="px-1 py-2 text-xs uppercase font-semibold">Giờ</td>
              <td className="px-1 py-2 text-xs uppercase font-semibold">Mã chứng từ</td>
              <td className="px-1 py-2 text-xs uppercase font-semibold">Tên khách</td>
              <td className="px-1 py-2 text-right text-xs uppercase font-semibold">Tiền mặt</td>
              <td className="px-1 py-2 text-right text-xs uppercase font-semibold">Chuyển khoản</td>
              <td className="px-1 py-2 text-xs uppercase font-semibold">Ghi chú</td>
              <td className="px-1 py-2 text-xs uppercase font-semibold">Tài khoản nhận</td>
            </tr>
            {debtIncome.map((row) => renderIncomeExpenseRow(row, "debt"))}
            {!debtIncome.length && (
              <tr className="border-b">
                <td colSpan={7} className="px-1 py-2 text-center text-slate-400">
                  Không có phiếu thu công nợ
                </td>
              </tr>
            )}
            <tr className="bg-slate-50 font-semibold">
              <td colSpan={3} className="px-1 py-2">
                Tổng thu công nợ
              </td>
              <td className="px-1 py-2 text-right">
                {formatMoney(summary?.debtIncomeCashAmount || 0)}
              </td>
              <td className="px-1 py-2 text-right">
                {formatMoney(summary?.debtIncomeBankAmount || 0)}
              </td>
              <td colSpan={2} className="px-1 py-2 text-right">
                {formatMoney(summary?.debtIncomeTotalAmount || 0)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
