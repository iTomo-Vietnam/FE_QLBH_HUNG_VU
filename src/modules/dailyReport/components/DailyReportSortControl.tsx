import React from "react";
import { Button } from "antd";
import { AppSelect } from "@/shared/components";
import { SortDirection } from "./dailyReportModal.types";

interface Props {
  value: string;
  direction: SortDirection;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  onDirectionChange: () => void;
}

export const DailyReportSortControl: React.FC<Props> = ({
  value,
  direction,
  options,
  onChange,
  onDirectionChange,
}) => (
  <div data-highlight-control className="flex items-center gap-1.5 text-[11px] text-slate-500">
    <span className="flex-shrink-0">Sắp xếp theo:</span>
    <AppSelect
      size="small"
      value={value}
      options={options}
      onChange={onChange}
      popupMatchSelectWidth={false}
      className="min-w-[118px]"
    />
    <Button
      size="small"
      type="text"
      className="!px-1.5 !text-slate-600"
      title={direction === "asc" ? "Tăng dần" : "Giảm dần"}
      onClick={onDirectionChange}
    >
      {direction === "asc" ? "↑" : "↓"}
    </Button>
  </div>
);
