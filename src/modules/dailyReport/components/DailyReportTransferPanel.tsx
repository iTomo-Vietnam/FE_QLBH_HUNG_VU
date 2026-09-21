import React from "react";
import { Tag } from "antd";
import { formatMoney } from "@/shared/utils/number.util";
import { DailyReport, DailyTransferNoteFundSummary } from "../dailyReport.model";
import { DailyTransferNote } from "@/modules/transferNote/partials/DailyTransferNote";
import { TransferNote } from "@/modules/transferNote/transferNote.model";

interface Props {
  report: DailyReport | null;
  transferAccountSummary: DailyTransferNoteFundSummary[];
  transferCompanyAmount: number;
  onReferenceCodeClick: (record: TransferNote) => void;
  onChanged: () => void;
}

export const DailyReportTransferPanel: React.FC<Props> = ({
  report,
  transferAccountSummary,
  transferCompanyAmount,
  onReferenceCodeClick,
  onChanged,
}) => (
  <section className="flex min-h-[600px] min-w-0 flex-col overflow-hidden border-slate-200 2xl:min-h-0 2xl:border-l 2xl:pl-3">
    <div className="mb-2 flex shrink-0 items-center justify-between gap-2 px-1">
      <div>
        <h3 className="font-semibold text-slate-800">Quản lý ghi chú chuyển khoản</h3>
        <p className="text-xs text-slate-500">Theo dõi đối soát theo từng tài khoản nhận</p>
      </div>
      <Tag color="purple">{report?.transferNoteSnapshots?.length || 0} ghi chú</Tag>
    </div>

    <div className="mb-2 shrink-0 border-b border-slate-200 pb-2">
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
        Tổng chuyển khoản hợp lệ
      </div>
      <div className="max-h-28 overflow-auto">
        <table className="w-full border-collapse text-xs">
          <tbody>
            {transferAccountSummary.map((item) => (
              <tr key={item.fundId} className="border-b border-slate-100">
                <td className="px-1 py-1">Cá nhân · {item.fundSnapshot?.name || "—"}</td>
                <td className="px-1 py-1 text-right font-medium">{formatMoney(item.amount)}</td>
              </tr>
            ))}
            <tr className="font-semibold">
              <td className="px-1 py-1">Công ty</td>
              <td className="px-1 py-1 text-right">{formatMoney(transferCompanyAmount)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div className="min-h-0 flex-1">
      <DailyTransferNote onClickReferenceCode={onReferenceCodeClick} onChanged={onChanged} />
    </div>
  </section>
);
