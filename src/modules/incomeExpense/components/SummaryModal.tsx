import { FilterItem } from "@/shared/interfaces";
import { Modal, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { AttributeType } from "@/modules/attribute/attribute.enum";
import { formatMoney } from "@/shared/utils/number.util";

interface Props {
  open: boolean;
  onClose: () => void;
  data: FilterItem[];
  totalIncome: number;
  totalExpense: number;
}

export const SummaryModal: React.FC<Props> = ({ open, onClose, data, totalIncome, totalExpense }) => {
  const incomeItems = data.filter((item) => item.type === AttributeType.INCOME_CATEGORY);
  const expenseItems = data.filter((item) => item.type === AttributeType.EXPENSE_CATEGORY);
  const columns: ColumnsType<FilterItem> = [
    { title: "Danh mục", dataIndex: "name", key: "name" },
    { title: "Số tiền", dataIndex: "value", key: "value", align: "right", width: 160, render: (value: number) => formatMoney(value ?? 0) },
  ];

  return <Modal title="Thống kê thu chi" open={open} onCancel={onClose} footer={null} width={600}>
    <div className="max-h-[80vh] overflow-x-hidden overflow-y-auto">
      <section>
        <h3 className="mb-2 font-semibold text-blue-600">Danh mục thu, {formatMoney(totalIncome)}</h3>
        <Table<FilterItem> rowKey={(item) => `income:${item.id}`} size="small" pagination={false} dataSource={incomeItems} columns={columns} locale={{ emptyText: "Không có danh mục thu" }} />
      </section>
      <section className="mt-4">
        <h3 className="mb-2 font-semibold text-red-600">Danh mục chi, {formatMoney(totalExpense)}</h3>
        <Table<FilterItem> rowKey={(item) => `expense:${item.id}`} size="small" pagination={false} dataSource={expenseItems} columns={columns} locale={{ emptyText: "Không có danh mục chi" }} />
      </section>
    </div>
  </Modal>;
};
