import React from "react";
import { Tag } from "antd";
import { TableColumnConfig, ObjectTableProps, TableBooleanCell } from "@/shared/components";
import { InventoryAdjustment } from "../inventoryAdjustment.model";
import { formatDateTimeDDMMYYYY } from "@/shared/utils/date.util";
import { formatMoney, formatQuantity } from "@/shared/utils/number.util";

interface Props extends ObjectTableProps {
  onViewDetail?: (r: InventoryAdjustment) => void;
}
export const InventoryAdjustmentTable: React.FC<Props> = ({ onViewDetail, ...rest }) => {
  const cols: any = [
    {
      title: "Mã",
      dataIndex: "code",
      key: "code",
      width: 130,
      className: "code-column font-mono",
      fixed: "left",
      render: (v: string) => v,
    },
    {
      title: "Ngày",
      dataIndex: "occurredAt",
      key: "date",
      width: 110,
      align: "center",
      render: (v: string) => (v ? formatDateTimeDDMMYYYY(v) : "--"),
    },
    {
      title: "Lý do",
      dataIndex: "reason",
      key: "reason",
      width: 220,
      render: (v: string | null) => v || "--",
    },
    {
      title: "SL chênh lệch",
      dataIndex: "totalAdjustmentQuantity",
      key: "totalAdjustmentQuantity",
      width: 120,
      align: "right",
      render: (v: number) => (v === null || v === undefined ? "--" : formatQuantity(v)),
    },
    {
      title: "Giá trị CL",
      dataIndex: "totalAdjustmentAmount",
      key: "totalAdjustmentAmount",
      width: 150,
      align: "right",
      render: (v: number) => formatMoney(v),
    },
    {
      title: "Đầu kỳ ?",
      dataIndex: "isInitial",
      key: "isInitial",
      width: 120,
      align: "center",
      render: (v: boolean) => <TableBooleanCell value={v} />,
    },
  ];
  return (
    <TableColumnConfig
      columns={cols}
      itemName="Kiểm kho"
      tableKey="inventoryAdjustment-table"
      onViewDetail={onViewDetail}
      {...rest}
    />
  );
};
