import { useState } from "react";
import { Button, message } from "antd";
import { Icon } from "@iconify/react";
import dayjs from "dayjs";
import { getData } from "@/shared/api/apiClient";
import { ApiRequestQuery, SummaryData } from "@/shared/interfaces/api";
import { partnerDebtRefTypeMap } from "@/modules/partnerDebtReport/partnerDebtReport.model";

export const fundRefLabels: Record<string, string> = {
  income: "Thu tiền", expense: "Chi tiền", transfer: "Chuyển quỹ", adjustment: "Điều chỉnh số dư",
};

type AmountRow = {
  code?: string; name?: string; openingAmount?: number; inAmount?: number; outAmount?: number; closingAmount: number;
  occurredAt?: string; refCode?: string; refType?: string; amount?: number; type?: string;
};

interface Props {
  url: string;
  params: ApiRequestQuery & { partnerId?: string; fundId?: string; side?: string; refType?: string; storeIds?: string[] };
  title: string;
  detail?: boolean;
}

export function ReportExcelButton({ url, params, title, detail }: Props) {
  const [busy, setBusy] = useState(false);
  async function exportReport() {
    setBusy(true);
    try {
      const { default: ExcelJS } = await import("exceljs");
      const book = new ExcelJS.Workbook();
      const sheet = book.addWorksheet("Báo cáo");
      sheet.addRow([title]);
      sheet.addRow(["Từ ngày", params.startAt && dayjs(params.startAt).format("DD/MM/YYYY"), "Đến ngày", params.endAt && dayjs(params.endAt).format("DD/MM/YYYY")]);
      const headers = detail ? ["Ngày", "Loại chứng từ", "Số chứng từ", "Tăng", "Giảm", "Số dư"] :
        ["Mã", "Tên", "Đầu kỳ", "Tăng", "Giảm", "Cuối kỳ"];
      sheet.addRow(headers).font = { bold: true };
      let summary: SummaryData | null | undefined;
      let pages = 1;
      for (let page = 1; page <= pages; page++) {
        const response = await getData<AmountRow[]>(url, { ...params, page, size: 500 });
        pages = response.pagination?.totalPages ?? 1;
        if (page === 1) {
          summary = response.summary;
          if (detail) sheet.addRow(["Đầu kỳ", "", "", "", "", summary?.openingAmount ?? 0]);
        }
        for (const row of response.data ?? []) {
          const ref = row.refType ?? "";
          const labels: Record<string, string> = params.fundId ? fundRefLabels : partnerDebtRefTypeMap;
          sheet.addRow(detail
            ? [dayjs(row.occurredAt).format("DD/MM/YYYY HH:mm"), labels[ref] ?? ref, row.refCode ?? "",
              row.inAmount ?? (row.type === "in" ? row.amount : 0), row.outAmount ?? (row.type === "out" ? row.amount : 0), row.closingAmount]
            : [row.code, row.name, row.openingAmount, row.inAmount, row.outAmount, row.closingAmount]);
        }
      }
      sheet.addRow([detail ? "Cuối kỳ" : "Tổng", "", detail ? "" : summary?.openingAmount, summary?.inAmount, summary?.outAmount, summary?.closingAmount]).font = { bold: true };
      [24,36,22,20,20,20].forEach((width,i) => {
        const col = sheet.getColumn(i + 1);
        col.width = width;
        if (i >= (detail ? 3 : 2)) col.numFmt = "#,##0.##;[Red]-#,##0.##;0";
      });
      const file = new Blob([await book.xlsx.writeBuffer()], {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = title.replace(/[\\/:*?"<>|]/g, "-") + ".xlsx";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch {
      message.error("Không thể xuất Excel. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }
  return <Button loading={busy} onClick={exportReport} icon={<Icon icon="mdi:microsoft-excel" />}>Xuất Excel</Button>;
}
