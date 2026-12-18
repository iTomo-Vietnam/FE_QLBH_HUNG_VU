import React, { useMemo } from "react";
import { Tag } from "antd";
import { ColumnsConfigType, ObjectTableProps, TableColumnConfig } from "@/shared/components/table";
import { formatDateTimeDDMMYYYY } from "@/shared/utils/date.util";
import { formatMoney } from "@/shared/utils/number.util";
import {
  IncomeExpense,
  IncomeExpenseStatus,
  IncomeExpenseType,
  paymentPartyLabels,
} from "../incomeExpense.model";
import { IncomeExpenseStatusTag, IncomeExpenseTypeTag } from "./Tag";
import { getPayerInfo } from "../incomeExpense.util";

interface IncomeExpenseTableProps extends ObjectTableProps {
  onViewDetail?: (record: IncomeExpense) => void;
}

export const IncomeExpenseTable: React.FC<IncomeExpenseTableProps> = ({
  onViewDetail,
  ...rest
}) => {
  const columns = useMemo(
    (): ColumnsConfigType<IncomeExpense> => [
      {
        title: "Số phiếu",
        dataIndex: "code",
        key: "code",
        width: 100,
        fixed: "left",
        className: "code-column font-mono",
        render: (value: string) => value,
      },
      {
        title: "Thời gian",
        dataIndex: "occurredAt",
        key: "occurredAt",
        width: 120,
        render: (value: string) => formatDateTimeDDMMYYYY(value),
      },
      {
        title: "Loại",
        dataIndex: "type",
        key: "type",
        width: 100,
        align: "center",
        render: (value: IncomeExpenseType) => <IncomeExpenseTypeTag value={value} />,
      },
      {
        title: "Số tiền",
        dataIndex: "amount",
        key: "amount",
        width: 120,
        align: "right",
        render: (value: number, record: IncomeExpense) => (
          <span
            className={
              record.type === IncomeExpenseType.INCOME
                ? "font-medium text-blue-600"
                : "font-medium text-red-600"
            }
          >
            {formatMoney(value)}
          </span>
        ),
      },
      {
        title: "Danh mục",
        key: "category",
        width: 150,
        render: (_: unknown, record: IncomeExpense) =>
          record.category?.name || record.categorySnapshot?.name || "—",
      },
      {
        title: "Đối tượng",
        key: "paymentPartyType",
        dataIndex: "paymentPartyType",
        width: 80,
        render: (value: IncomeExpense["paymentPartyType"]) => paymentPartyLabels[value] || "—",
      },
      {
        title: "Họ tên",
        key: "payerName",
        width: 150,
        render: (record: IncomeExpense) => getPayerInfo(record)?.name || "—",
      },
      {
        title: "Quỹ",
        key: "fund",
        width: 120,
        render: (_: unknown, record: IncomeExpense) =>
          record.fund?.name || record.fundSnapshot?.name || "—",
      },
      {
        title: "Nội dung",
        dataIndex: "description",
        key: "description",
        width: 240,
        hidden: true,
        render: (value: string | null) => value || "—",
      },
      {
        title: "Ghi chú",
        dataIndex: "note",
        key: "note",
        width: 220,
        hidden: true,
        render: (value: string | null) => value || "—",
      },
      {
        title: "Trạng thái",
        dataIndex: "status",
        key: "status",
        width: 80,
        align: "center",
        fixed: "right",
        render: (value: IncomeExpenseStatus) => <IncomeExpenseStatusTag value={value} />,
      },
    ],
    [],
  );
  return (
    <TableColumnConfig
      onViewDetail={onViewDetail}
      columns={columns}
      itemName="phiếu thu chi"
      tableKey="income-expense-table"
      showCreator={false}
      showUpdater={false}
      {...rest}
    />
  );
};
