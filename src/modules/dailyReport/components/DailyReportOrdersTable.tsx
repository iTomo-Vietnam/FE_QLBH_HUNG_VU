import React from "react";
import { Tooltip } from "antd";
import { FundType } from "@/modules/fund/fund.model";
import { formatMoney } from "@/shared/utils/number.util";
import { DailyOrderSnapshot, DailyReportSummary } from "../dailyReport.model";
import { PaymentDetailContent } from "./PaymentDetailContent";
import { DailyReportSortControl } from "./DailyReportSortControl";
import { Highlight, OrderSortKey, ReportRowRefs, SortDirection } from "./dailyReportModal.types";
import {
  getPaymentDisplay,
  isCombinedOrder,
  moneyOrEmpty,
  orderCellHighlightClass,
  orderSortOptions,
  paymentAmount,
  paymentRowKey,
  orderGroupKey,
  rowHighlightClass,
  shortTime,
} from "./dailyReportModal.utils";

interface Props {
  rows: DailyOrderSnapshot[];
  summary?: DailyReportSummary;
  loading: boolean;
  sortBy: OrderSortKey;
  sortDirection: SortDirection;
  highlight: Highlight | null;
  rowRefs: React.MutableRefObject<ReportRowRefs>;
  onSortByChange: (value: string) => void;
  onSortDirectionChange: () => void;
  onOpenPaymentDetail: (row: DailyOrderSnapshot) => void;
}

export const DailyReportOrdersTable: React.FC<Props> = ({
  rows,
  summary,
  loading,
  sortBy,
  sortDirection,
  highlight,
  rowRefs,
  onSortByChange,
  onSortDirectionChange,
  onOpenPaymentDetail,
}) => {
  const renderPaymentMethod = (row: DailyOrderSnapshot) => {
    const label = getPaymentDisplay(row);
    if (!isCombinedOrder(row)) return label;

    return (
      <Tooltip title={<PaymentDetailContent row={row} />}>
        <button
          type="button"
          className="font-semibold text-primary underline decoration-dotted underline-offset-2"
          onClick={(event) => {
            event.stopPropagation();
            onOpenPaymentDetail(row);
          }}
        >
          {label}
        </button>
      </Tooltip>
    );
  };

  const renderOrderRows = () =>
    rows.length ? (
      rows.map((row) => {
        const groupKey = orderGroupKey(row);
        const combined = isCombinedOrder(row);
        const cash = paymentAmount(row, FundType.CASH);
        const bank = paymentAmount(row, FundType.BANK);
        const cashKey = paymentRowKey(row, FundType.CASH);
        const bankKey = paymentRowKey(row, FundType.BANK);

        if (combined) {
          return (
            <React.Fragment key={row.id}>
              <tr
                ref={(node) => {
                  rowRefs.current[cashKey] = node;
                  rowRefs.current[groupKey] = node;
                }}
                className={`border-b border-slate-100 transition-colors ${rowHighlightClass(highlight, cashKey)}`}
              >
                <td
                  className={`whitespace-nowrap px-1 py-1 text-center ${orderCellHighlightClass(row, cashKey, "common", highlight)}`}
                  rowSpan={2}
                >
                  {shortTime(row.occurredAt)}
                </td>
                <td
                  className={`px-1 py-1 ${orderCellHighlightClass(row, cashKey, "common", highlight)}`}
                  rowSpan={2}
                >
                  {row.code}
                </td>
                <td
                  className={`max-w-[180px] truncate px-1 py-1 ${orderCellHighlightClass(row, cashKey, "common", highlight)}`}
                  title={row.partnerName || "Khách lẻ"}
                  rowSpan={2}
                >
                  {row.partnerName || "Khách lẻ"}
                </td>
                <td
                  className={`px-1 py-1 text-center ${orderCellHighlightClass(row, cashKey, "common", highlight)}`}
                  rowSpan={2}
                >
                  {renderPaymentMethod(row)}
                </td>
                <td
                  className={`px-1 py-1 text-right ${orderCellHighlightClass(row, cashKey, "total", highlight)}`}
                  rowSpan={2}
                >
                  {formatMoney(row.totalAmount)}
                </td>
                <td
                  className={`px-1 py-1 text-right ${orderCellHighlightClass(row, cashKey, "paidCash", highlight)}`}
                >
                  {formatMoney(cash)}
                </td>
                <td
                  className={`px-1 py-1 text-right ${orderCellHighlightClass(row, cashKey, "debt", highlight)}`}
                  rowSpan={2}
                >
                  {moneyOrEmpty(row.debtAmount)}
                </td>
              </tr>
              <tr
                ref={(node) => {
                  rowRefs.current[bankKey] = node;
                }}
                className={`border-b border-slate-100 transition-colors ${rowHighlightClass(highlight, bankKey)}`}
              >
                <td
                  className={`px-1 py-1 text-right ${orderCellHighlightClass(row, bankKey, "paidBank", highlight)}`}
                >
                  {formatMoney(bank)}
                </td>
              </tr>
            </React.Fragment>
          );
        }

        return (
          <tr
            key={row.id}
            ref={(node) => {
              rowRefs.current[groupKey] = node;
            }}
            className={`border-b border-slate-100 transition-colors ${rowHighlightClass(highlight, groupKey)}`}
          >
            <td
              className={`whitespace-nowrap px-1 py-1 text-center ${orderCellHighlightClass(row, groupKey, "common", highlight)}`}
            >
              {shortTime(row.occurredAt)}
            </td>
            <td
              className={`px-1 py-1 ${orderCellHighlightClass(row, groupKey, "common", highlight)}`}
            >
              {row.code}
            </td>
            <td
              className={`max-w-[180px] truncate px-1 py-1 ${orderCellHighlightClass(row, groupKey, "common", highlight)}`}
              title={row.partnerName || "Khách lẻ"}
            >
              {row.partnerName || "Khách lẻ"}
            </td>
            <td
              className={`px-1 py-1 text-center ${orderCellHighlightClass(row, groupKey, "common", highlight)}`}
            >
              {renderPaymentMethod(row)}
            </td>
            <td
              className={`px-1 py-1 text-right ${orderCellHighlightClass(row, groupKey, "total", highlight)}`}
            >
              {formatMoney(row.totalAmount)}
            </td>
            <td
              className={`px-1 py-1 text-right ${orderCellHighlightClass(row, groupKey, "paid", highlight)}`}
            >
              {formatMoney(row.paidAmount)}
            </td>
            <td
              className={`px-1 py-1 text-right ${orderCellHighlightClass(row, groupKey, "debt", highlight)}`}
            >
              {moneyOrEmpty(row.debtAmount)}
            </td>
          </tr>
        );
      })
    ) : (
      <tr className="border-b">
        <td colSpan={7} className="px-1 py-8 text-center text-slate-400">
          Không có hóa đơn hoàn thành trong ngày
        </td>
      </tr>
    );

  return (
    <div className="overflow-hidden border-y border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-1.5 py-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-800">Thống kê hóa đơn</h4>
          <p className="text-[11px] text-slate-500">Đơn bán trước, đơn đổi trả sau</p>
        </div>
        <DailyReportSortControl
          value={sortBy}
          direction={sortDirection}
          options={orderSortOptions}
          onChange={onSortByChange}
          onDirectionChange={onSortDirectionChange}
        />
      </div>
      <div className="max-h-[min(42vh,480px)] overflow-auto">
        <table className="min-w-[880px] w-full border-collapse text-xs">
          <colgroup>
            <col className="w-20" />
            <col className="w-28" />
            <col className="min-w-40 max-w-64" />
            <col className="w-24" />
            <col className="w-28" />
            <col className="w-28" />
            <col className="w-28" />
          </colgroup>
          <thead className="sticky top-0 z-10 bg-slate-100 text-left text-slate-600">
            <tr className="text-xs border-b">
              <th className="px-1 py-2 text-center uppercase font-semibold">Giờ</th>
              <th className="px-1 py-2 uppercase font-semibold">Mã chứng từ</th>
              <th className="px-1 py-2 uppercase font-semibold">Khách hàng</th>
              <th className="px-1 py-2 text-center uppercase font-semibold">Hình thức TT</th>
              <th className="px-1 py-2 text-right uppercase font-semibold">Tổng tiền hàng</th>
              <th className="px-1 py-2 text-right uppercase font-semibold">Thực thu</th>
              <th className="px-1 py-2 text-right uppercase font-semibold">Ghi nợ</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-1 py-8 text-center text-slate-400">
                  Đang tải...
                </td>
              </tr>
            ) : (
              renderOrderRows()
            )}
          </tbody>
          <tfoot className="bg-slate-50 font-semibold text-slate-700">
            <tr>
              <td colSpan={4} className="border-t px-1 py-2">
                TỔNG
              </td>
              <td className="border-t px-1 py-2 text-right">
                {formatMoney(summary?.orderTotalAmount || 0)}
              </td>
              <td className="border-t px-1 py-2 text-right">
                {formatMoney(summary?.orderPaidAmount || 0)}
              </td>
              <td className="border-t px-1 py-2 text-right">
                {formatMoney(summary?.orderDebtAmount || 0)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
