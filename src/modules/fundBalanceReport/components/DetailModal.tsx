import { Modal } from "antd";
import { TableColumnConfig, ColumnsConfigType } from "@/shared/components";
import { PaginationProps } from "@/shared/interfaces/api";
import { formatDateTimeDDMMYYYY } from "@/shared/utils/date.util";
import { formatMoney } from "@/shared/utils/number.util";
import { fundRefLabels } from "@/modules/reports/ReportExcelButton";
import { FundBalanceReport, FundMovement } from "../fundBalanceReport.model";

type BalanceSummary = Pick<FundBalanceReport, "openingAmount" | "inAmount" | "outAmount" | "closingAmount">;
type Row = Partial<FundMovement> & { id: string; label?: string; isSummary?: boolean; stickyPosition?: "top" | "bottom" };

interface Props {
  fund?: FundBalanceReport;
  dataSource: FundMovement[];
  summary?: Partial<BalanceSummary> | null;
  pagination?: PaginationProps | null;
  loading: boolean;
  setPage: (page: number) => void;
  setSize: (size: number) => void;
  actions?: React.ReactNode;
  onClose: () => void;
}

export const DetailFundBalanceReportModal: React.FC<Props> = ({ fund, dataSource, summary, pagination, loading, setPage, setSize, actions, onClose }) => {
  const rows: Row[] = [
    { id: "opening", label: "Đầu kỳ", closingAmount: summary?.openingAmount ?? 0, isSummary: true, stickyPosition: "top" },
    ...dataSource,
    { id: "movement", label: "Tổng phát sinh", inAmount: summary?.inAmount ?? 0, outAmount: summary?.outAmount ?? 0, isSummary: true, stickyPosition: "bottom" },
    { id: "closing", label: "Cuối kỳ", closingAmount: summary?.closingAmount ?? 0, isSummary: true, stickyPosition: "bottom" },
  ];
  const amount = (value?: number) => value == null ? "" : formatMoney(value);
  const columns: ColumnsConfigType<Row> = [
    { title: "Thời gian", key: "occurredAt", dataIndex: "occurredAt", width: 170, render: (value: string, row) => row.isSummary ? row.label : value ? formatDateTimeDDMMYYYY(value) : "" },
    { title: "Loại chứng từ", key: "refType", dataIndex: "refType", width: 160, render: (value: string) => value ? fundRefLabels[value] || value : "" },
    { title: "Số chứng từ", key: "refCode", dataIndex: "refCode", width: 140 },
    { title: "Tăng", key: "inAmount", dataIndex: "inAmount", width: 140, align: "right", render: amount },
    { title: "Giảm", key: "outAmount", dataIndex: "outAmount", width: 140, align: "right", render: amount },
    { title: "Số dư", key: "closingAmount", dataIndex: "closingAmount", width: 140, align: "right", render: amount },
  ];
  return <Modal open={Boolean(fund)} title={fund ? `Biến động số dư · ${fund.name}` : undefined} onCancel={onClose} footer={null} width={1000} destroyOnClose>
    {fund && <>
      <div className="mb-2 flex justify-end gap-2">{actions}</div>
      <div className="table-h-full rounded-lg border overflow-hidden">
        <TableColumnConfig rowKey="id" tableKey="fundBalanceReport-movement-table" columns={columns} dataSource={rows} loading={loading}
          pagination={pagination} setPage={setPage} setSize={setSize} itemName="chứng từ" showCreator={false} showUpdater={false}
          scroll={{ x: 890, y: 420 }}
          rowClassName={(row) => row.stickyPosition === "top" ? "summary-row sticky-top-row font-semibold" : row.stickyPosition === "bottom" ? "summary-row sticky-bottom-row font-semibold" : ""}
        />
      </div>
    </>}
  </Modal>;
};
