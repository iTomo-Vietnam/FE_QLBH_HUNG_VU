import { formatDateTimeDDMMYYYY } from "@/shared/utils/date.util";
import { formatMoney } from "@/shared/utils/number.util";
import { FundType } from "@/modules/fund/fund.model";
import {
  DailyIncomeExpenseSnapshot,
  DailyOrderSnapshot,
} from "../dailyReport.model";
import {
  CashFlowHighlightColumn,
  CashFlowKind,
  CashFlowSortKey,
  Highlight,
  HighlightTone,
  OrderHighlightColumn,
  OrderSortKey,
  SortDirection,
} from "./dailyReportModal.types";

export const orderSortOptions = [
  { value: "occurredAt", label: "Giờ" },
  { value: "code", label: "Mã chứng từ" },
  { value: "paymentMethod", label: "Hình thức TT" },
  { value: "totalAmount", label: "Tổng tiền hàng" },
  { value: "paidAmount", label: "Thực thu" },
  { value: "debtAmount", label: "Ghi nợ" },
];

export const cashFlowSortOptions = [
  { value: "occurredAt", label: "Giờ" },
  { value: "code", label: "Mã chứng từ" },
  { value: "fund", label: "Quỹ nhận" },
  { value: "amount", label: "Số tiền" },
  { value: "description", label: "Nội dung" },
];

export const shortTime = (value: string | Date) => {
  const parts = formatDateTimeDDMMYYYY(value).split(" ");
  return parts[parts.length - 1] || "—";
};

export const paymentAmount = (row: DailyOrderSnapshot, type: FundType) =>
  row.payments
    .filter((item) => item.fundSnapshot?.type === type)
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

export const hasPayment = (row: DailyOrderSnapshot, type: FundType) =>
  paymentAmount(row, type) > 0.009;

export const getPaymentDisplay = (row: DailyOrderSnapshot) => {
  const hasCash = hasPayment(row, FundType.CASH);
  const hasBank = hasPayment(row, FundType.BANK);
  const hasDebt = Number(row.debtAmount || 0) > 0.009;

  if (hasDebt) {
    if (hasCash && hasBank) return "TM/CK/Nợ";
    if (hasCash) return "TM/Nợ";
    if (hasBank) return "CK/Nợ";
    return "Nợ";
  }
  if (hasCash && hasBank) return "TM/CK";
  if (hasBank) return "CK";
  if (hasCash) return "TM";

  return (
    ({ DEBT: "Nợ", CASH: "TM", BANK: "CK", COMBINED: "TM/CK" } as Record<string, string>)[
      row.paymentMethod
    ] || row.paymentMethod
  );
};

export const getPaymentRank = (row: DailyOrderSnapshot) => {
  const label = getPaymentDisplay(row);
  return (
    (
      {
        Nợ: 0,
        "TM/Nợ": 1,
        "CK/Nợ": 2,
        "TM/CK/Nợ": 3,
        TM: 4,
        CK: 5,
        "TM/CK": 6,
      } as Record<string, number>
    )[label] ?? 99
  );
};

export const isCombinedOrder = (row: DailyOrderSnapshot) =>
  hasPayment(row, FundType.CASH) && hasPayment(row, FundType.BANK);

export const incomeExpenseAmount = (row: DailyIncomeExpenseSnapshot, type: FundType) =>
  row.fundSnapshot?.type === type ? Number(row.amount || 0) : 0;

export const moneyOrEmpty = (value: number) => (value ? formatMoney(value) : "");

const compareText = (left?: string | null, right?: string | null) =>
  (left || "").localeCompare(right || "", "vi", { numeric: true, sensitivity: "base" });

const compareDate = (left: string | Date, right: string | Date) =>
  new Date(left).getTime() - new Date(right).getTime();

const getCodeParts = (code: string): [number, number] => {
  const match = code.match(/(\d+)(?:\.(\d+))?$/);
  return [Number(match?.[1] || Number.MAX_SAFE_INTEGER), Number(match?.[2] || 0)];
};

const compareCode = (left: string, right: string) => {
  const leftParts = getCodeParts(left);
  const rightParts = getCodeParts(right);
  return leftParts[0] - rightParts[0] || leftParts[1] - rightParts[1] || compareText(left, right);
};

const compareOrderCode = (left: DailyOrderSnapshot, right: DailyOrderSnapshot) => {
  const leftTypeRank = left.type === "sale" ? 0 : 1;
  const rightTypeRank = right.type === "sale" ? 0 : 1;
  return leftTypeRank - rightTypeRank || compareCode(left.code, right.code);
};

export const sortOrders = (
  rows: DailyOrderSnapshot[],
  sortBy: OrderSortKey,
  direction: SortDirection,
) => {
  const factor = direction === "asc" ? 1 : -1;
  return [...rows].sort((left, right) => {
    let result = 0;
    switch (sortBy) {
      case "code":
        result = compareOrderCode(left, right);
        break;
      case "paymentMethod":
        result = getPaymentRank(left) - getPaymentRank(right);
        break;
      case "totalAmount":
        result = left.totalAmount - right.totalAmount;
        break;
      case "paidAmount":
        result = left.paidAmount - right.paidAmount;
        break;
      case "debtAmount":
        result = left.debtAmount - right.debtAmount;
        break;
      case "occurredAt":
      default:
        result = compareDate(left.occurredAt, right.occurredAt);
        break;
    }

    if (result) return result * factor;
    if (sortBy !== "occurredAt") {
      const timeResult = compareDate(left.occurredAt, right.occurredAt);
      if (timeResult) return timeResult;
    }
    return compareText(left.id, right.id);
  });
};

export const sortCashFlow = (
  rows: DailyIncomeExpenseSnapshot[],
  sortBy: CashFlowSortKey,
  direction: SortDirection,
) => {
  const factor = direction === "asc" ? 1 : -1;
  return [...rows].sort((left, right) => {
    let result = 0;
    switch (sortBy) {
      case "code":
        result = compareCode(left.code, right.code);
        break;
      case "fund":
        result = compareText(left.fundSnapshot?.name, right.fundSnapshot?.name);
        break;
      case "amount":
        result = Number(left.amount || 0) - Number(right.amount || 0);
        break;
      case "description":
        result = compareText(
          left.categoryName || left.partnerName || left.description,
          right.categoryName || right.partnerName || right.description,
        );
        break;
      case "occurredAt":
      default:
        result = compareDate(left.occurredAt, right.occurredAt);
        break;
    }

    if (result) return result * factor;
    if (sortBy !== "occurredAt") {
      const timeResult = compareDate(left.occurredAt, right.occurredAt);
      if (timeResult) return timeResult;
    }
    return compareText(left.id, right.id);
  });
};

export const highlightClass = (tone: HighlightTone) => {
  if (tone === "formula") {
    return "bg-amber-100 text-amber-950 ring-1 ring-inset ring-amber-300";
  }
  return tone === "valid"
    ? "bg-sky-100 text-sky-950 ring-1 ring-inset ring-sky-400"
    : "bg-red-100 text-red-950 ring-1 ring-inset ring-red-400";
};

export const rowHighlightClass = (highlight: Highlight | null, key: string) => {
  if (!highlight?.rowKeys?.includes(key)) return "hover:bg-slate-100";
  return `${highlightClass(highlight.tone)} transition-colors`;
};

export const orderGroupKey = (row: DailyOrderSnapshot) => `order:${row.id}`;

export const paymentRowKey = (row: DailyOrderSnapshot, type: FundType) =>
  `${orderGroupKey(row)}:${type}`;

export const cashFlowKey = (kind: CashFlowKind, row: DailyIncomeExpenseSnapshot) =>
  `${kind}:${row.id}`;

export const orderCellHighlightClass = (
  row: DailyOrderSnapshot,
  rowKey: string,
  column: OrderHighlightColumn | "common",
  highlight: Highlight | null,
) => {
  const groupKey = orderGroupKey(row);
  const rowActive = highlight?.rowKeys?.includes(rowKey);
  const groupActive = Boolean(
    highlight?.orderGroups?.includes(groupKey) ||
      highlight?.rowKeys?.some((key) => key === groupKey || key.startsWith(`${groupKey}:`)),
  );
  const isPaymentColumn =
    highlight?.paymentType &&
    ((highlight.paymentType === FundType.CASH && (column === "paid" || column === "paidCash")) ||
      (highlight.paymentType === FundType.BANK && (column === "paid" || column === "paidBank")));
  const formulaActive =
    groupActive &&
    ((highlight?.orderColumn && highlight.orderColumn === column) ||
      (highlight?.paymentType && (column === "common" || isPaymentColumn)));

  return rowActive || formulaActive ? highlightClass(highlight?.tone || "formula") : "";
};

export const cashFlowCellHighlightClass = (
  key: string,
  column: CashFlowHighlightColumn,
  highlight: Highlight | null,
) => {
  const rowActive = highlight?.rowKeys?.includes(key);
  const formulaActive =
    highlight?.cashFlowKeys?.includes(key) &&
    (!highlight.cashFlowColumn || highlight.cashFlowColumn === column);
  return rowActive || formulaActive ? highlightClass(highlight?.tone || "formula") : "";
};
