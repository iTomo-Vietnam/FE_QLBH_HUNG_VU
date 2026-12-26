import React, { useMemo } from "react";
import { ColumnsConfigType, ObjectTableProps, TableColumnConfig } from "@/shared/components";
import { formatDateTimeDDMMYYYY } from "@/shared/utils/date.util";
import { formatMoney } from "@/shared/utils/number.util";
import { Sale, OrderStatus } from "../model";
import { SaleStatusTag } from "./Tag";

interface Props extends ObjectTableProps {
  onViewDetail?: (record: Sale) => void;
  isReturn?: boolean;
  tableKey: string;
}

export const SaleTable: React.FC<Props> = ({ dataSource, summaryData, onViewDetail, ...rest }) => {
  const formatedDataSource = useMemo(() => {
    const summaryRow = {
      id: "summary",
      code: "Tổng",
      grossAmount: summaryData?.totalGrossAmount || 0,
      discountAmount: summaryData?.totalDiscountAmount || 0,
      netAmount: summaryData?.totalNetAmount || 0,
      taxAmount: summaryData?.totalTaxAmount || 0,
      totalAmount: summaryData?.totalAmount || 0,
      paidAmount: summaryData?.totalPaidAmount || 0,
      isSummary: true,
    };

    return [summaryRow, ...(dataSource || [])];
  }, [dataSource, summaryData]);

  const columns: ColumnsConfigType<Sale> = useMemo(
    () => [
      {
        title: "Mã đơn bán",
        key: "code",
        width: 100,
        fixed: "left",
        className: "font-mono",
        render: (record) => record.code,
      },
      {
        title: "Ngày bán",
        dataIndex: "orderAt",
        key: "orderAt",
        width: 150,
        render: (value) => formatDateTimeDDMMYYYY(value),
      },
      {
        title: "Khách hàng",
        key: "partner",
        width: 220,
        render: (record) => {
          const partnerDisplay = record.partner?.name || record.partnerSnapshot?.name || "Khách lẻ";
          return record.isSummary ? "" : partnerDisplay;
        },
      },
      {
        title: "Tiền hàng",
        dataIndex: "grossAmount",
        key: "grossAmount",
        width: 140,
        align: "right",
        render: (value) => formatMoney(value),
      },
      {
        title: "Giảm giá",
        dataIndex: "discountAmount",
        key: "discountAmount",
        width: 120,
        align: "right",
        render: (value) => formatMoney(value),
      },
      {
        title: "VAT",
        dataIndex: "taxAmount",
        key: "taxAmount",
        width: 120,
        align: "right",
        render: (value, record) => formatMoney(value),
      },
      {
        title: "Tổng đơn",
        dataIndex: "totalAmount",
        key: "totalAmount",
        width: 150,
        align: "right",
        className: "font-semibold",
        render: (value, record) => formatMoney(value),
      },
      {
        title: "Khách thanh toán",
        key: "paidAmount",
        width: 150,
        align: "right",
        render: (record: Sale) => formatMoney(Number(record.paidAmount || 0)),
      },
      {
        title: "Người soạn",
        key: "packer",
        width: 150,
        render: (record: Sale) =>
          record.packedAt ? record.packer?.name || record.packerSnapshot?.name || "" : "",
      },
      {
        title: "Thời gian soạn",
        dataIndex: "packedAt",
        key: "packedAt",
        width: 150,
        render: (value) => (value ? formatDateTimeDDMMYYYY(value) : ""),
      },
      {
        title: "Trạng thái",
        dataIndex: "status",
        key: "status",
        width: 120,
        align: "center",
        fixed: "right",
        render: (value: OrderStatus) => <SaleStatusTag value={value} />,
      },
    ],
    [],
  );

  return (
    <TableColumnConfig
      dataSource={formatedDataSource}
      hasSummary
      columns={columns}
      itemName={"đơn bán"}
      hasStoreInfo
      onViewDetail={onViewDetail}
      {...rest}
    />
  );
};
