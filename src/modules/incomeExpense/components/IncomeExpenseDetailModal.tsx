import { checkCanPermission } from "@/shared/utils/permission.util";
import React from "react";
import { Button, Descriptions, Modal } from "antd";
import { DetailModalProps } from "@/shared/interfaces/common";
import { formatDateTimeDDMMYYYY } from "@/shared/utils/date.util";
import { formatMoney } from "@/shared/utils/number.util";
import {
  IncomeExpense,
  IncomeExpenseType,
  PaymentPartyType,
  paymentPartyLabels,
} from "../incomeExpense.model";
import { getPayerInfo } from "../incomeExpense.util";
import { IncomeExpenseStatusTag, IncomeExpenseTypeTag } from "./Tag";

export const IncomeExpenseDetailModal: React.FC<DetailModalProps<IncomeExpense>> = ({
  open,
  data,
  onClose,
  onOpenUpdate,
  onDelete,
}) => {
  if (!data) return null;
  const isIncome = data.type === IncomeExpenseType.INCOME;
  const payerInfo = getPayerInfo(data);
  return (
    <Modal
      open={open}
      centered
      destroyOnClose
      footer={null}
      width={600}
      title={`Chi tiết ${isIncome ? "phiếu thu" : "phiếu chi"} ${data.code || ""}`}
      onCancel={onClose}
    >
      <Descriptions bordered size="small" column={1} labelStyle={{ width: 160 }}>
        <Descriptions.Item label="Loại">
          <IncomeExpenseTypeTag value={data.type} />
        </Descriptions.Item>
        <Descriptions.Item label="Trạng thái">
          <IncomeExpenseStatusTag value={data.status} />
        </Descriptions.Item>
        <Descriptions.Item label="Thời gian">
          {formatDateTimeDDMMYYYY(data.occurredAt)}
        </Descriptions.Item>
        <Descriptions.Item label="Số tiền">
          <span className={isIncome ? "font-semibold text-blue-600" : "font-semibold text-red-600"}>
            {formatMoney(data.amount)}
          </span>
        </Descriptions.Item>
        <Descriptions.Item label="Quỹ">
          {data.fund?.name || data.fundSnapshot?.name || "—"}
        </Descriptions.Item>
        <Descriptions.Item label={isIncome ? "Danh mục thu" : "Danh mục chi"}>
          {data.category?.name || data.categorySnapshot?.name || "—"}
        </Descriptions.Item>
        <Descriptions.Item label="Đối tượng thu chi">
          {paymentPartyLabels[data.paymentPartyType ?? PaymentPartyType.OTHER]}
        </Descriptions.Item>
        <Descriptions.Item label="Mã đối tượng">{payerInfo?.code || "—"}</Descriptions.Item>
        <Descriptions.Item label="Họ tên">{payerInfo?.name || "—"}</Descriptions.Item>
        <Descriptions.Item label="Tính công nợ">
          {data.affectsDebt ? "Có" : "Không"}
        </Descriptions.Item>
        <Descriptions.Item label="Nội dung">{data.description || "—"}</Descriptions.Item>
        <Descriptions.Item label="Ghi chú">{data.note || "—"}</Descriptions.Item>
      </Descriptions>
      <div className="mt-4 flex justify-end gap-2">
        {onDelete && checkCanPermission(data, "delete") && (
          <Button danger onClick={() => onDelete(data)}>
            Xóa
          </Button>
        )}
        <Button onClick={onClose}>Đóng</Button>
        {onOpenUpdate && checkCanPermission(data, "update") && (
          <Button type="primary" onClick={() => onOpenUpdate(data)}>
            Chỉnh sửa
          </Button>
        )}
      </div>
    </Modal>
  );
};
