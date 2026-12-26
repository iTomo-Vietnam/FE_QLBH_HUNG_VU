import React from "react";
import { formatMoney } from "@/shared/utils/number.util";

interface Props {
  label: string;
  value: number;
  accent?: string;
  active?: boolean;
  onClick?: () => void;
}

export const DailyReportMetricCard: React.FC<Props> = ({
  label,
  value,
  accent = "text-slate-800",
  active,
  onClick,
}) => (
  <button
    type="button"
    data-highlight-control
    className={`min-w-0 rounded-lg border bg-white px-2 py-1.5 text-left shadow-sm transition hover:border-primary/50 ${
      active ? "border-primary ring-2 ring-primary/30" : "border-slate-200"
    }`}
    onClick={onClick}
  >
    <div
      className="truncate text-[10px] font-medium uppercase tracking-wide text-slate-500"
      title={label}
    >
      {label}
    </div>
    <div className={`mt-0.5 text-sm font-bold ${accent}`}>{formatMoney(value)}</div>
  </button>
);
