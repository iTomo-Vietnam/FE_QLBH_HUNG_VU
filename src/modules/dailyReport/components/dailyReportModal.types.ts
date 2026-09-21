import { FundType } from "@/modules/fund/fund.model";

export interface DailyReportModalProps {
  open: boolean;
  onClose: () => void;
}

export type HighlightTone = "valid" | "invalid" | "formula";
export type OrderHighlightColumn = "total" | "paid" | "debt" | "paidCash" | "paidBank";
export type CashFlowHighlightColumn = "cash" | "bank" | "amount";

export type Highlight = {
  tone: HighlightTone;
  cardKey?: string;
  rowKeys?: string[];
  orderGroups?: string[];
  orderColumn?: OrderHighlightColumn;
  paymentType?: FundType;
  cashFlowKeys?: string[];
  cashFlowColumn?: CashFlowHighlightColumn;
};

export type SortDirection = "asc" | "desc";
export type OrderSortKey =
  | "occurredAt"
  | "code"
  | "paymentMethod"
  | "totalAmount"
  | "paidAmount"
  | "debtAmount";
export type CashFlowSortKey = "occurredAt" | "code" | "fund" | "amount" | "description";

export type ReportRowRefs = Record<string, HTMLTableRowElement | null>;

export type CashFlowKind = "expense" | "debt";
