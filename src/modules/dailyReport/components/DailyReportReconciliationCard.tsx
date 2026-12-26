import React from "react";
import { Tag } from "antd";
import { formatMoney } from "@/shared/utils/number.util";

interface Props {
  title: string;
  rows: Array<{ key: string; label: string; value: number }>;
  status: string;
  total: number;
  statusColor: string;
  totalKey: string;
  activeKey?: string;
  onRowClick?: (key: string) => void;
}

export const DailyReportReconciliationCard: React.FC<Props> = ({
  title,
  rows,
  status,
  total,
  statusColor,
  totalKey,
  activeKey,
  onRowClick,
}) => (
  <div className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 shadow-sm">
    <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-slate-700">{title}</div>
    <div className="space-y-0.5">
      {rows.map((row) => (
        <button
          key={row.key}
          type="button"
          data-highlight-control
          className={`flex w-full items-center justify-between gap-2 rounded px-1 py-0.5 text-left text-[11px] transition hover:bg-slate-100 ${
            activeKey === row.key ? "bg-amber-100 text-amber-950 ring-1 ring-amber-300" : ""
          }`}
          onClick={() => onRowClick?.(row.key)}
        >
          <span className="truncate text-slate-500" title={row.label}>
            {row.label}
          </span>
          <span className="shrink-0 font-medium text-slate-700">{formatMoney(row.value)}</span>
        </button>
      ))}
    </div>
    <button
      type="button"
      data-highlight-control
      className={`mt-1 flex w-full items-center justify-between gap-2 border-t border-slate-100 px-1 pt-1 text-left text-[11px] font-bold transition hover:bg-slate-100 ${
        activeKey === totalKey ? "bg-amber-100 text-amber-950" : ""
      }`}
      onClick={() => onRowClick?.(totalKey)}
    >
      <Tag color={statusColor} className="m-0 !text-[10px]">
        {status}
      </Tag>
      <span className="text-slate-800">{formatMoney(total)}</span>
    </button>
  </div>
);
