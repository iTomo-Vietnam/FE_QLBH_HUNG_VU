import { checkCanPermission } from "@/shared/utils/permission.util";
import React from "react";
import { Button, Descriptions, Modal, Tag } from "antd";
import { DetailModalProps } from "@/shared/interfaces/common";
import { formatDateTimeDDMMYYYY } from "@/shared/utils/date.util";
import { formatMoney } from "@/shared/utils/number.util";
import { VatDebtAdjustment } from "../vatDebtAdjustment.model";

export const VatDebtAdjustmentDetailModal: React.FC<DetailModalProps<VatDebtAdjustment>> = ({
  open,
  data,
  onClose,
  onOpenUpdate,
  onDelete,
}) => {
  if (!data) return null;
  return (
    <Modal
      open={open}
      centered
      destroyOnClose
      footer={null}
      title={`Chi tiết phiếu điều chỉnh VAT ${data.code || ""}`}
      onCancel={onClose}
    >
      <Descriptions bordered size="small" column={1}>
        <Descriptions.Item label="Thời gian">{formatDateTimeDDMMYYYY(data.occurredAt)}</Descriptions.Item>
        <Descriptions.Item label="VAT hệ thống">{formatMoney(data.expectedAmount)}</Descriptions.Item>
        <Descriptions.Item label="VAT thực tế">{formatMoney(data.countedAmount)}</Descriptions.Item>
        <Descriptions.Item label="Chênh lệch">
          <Tag color={data.deltaAmount < 0 ? "error" : "success"}>{formatMoney(data.deltaAmount)}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Loại">{data.isInitial ? "Số dư đầu kỳ" : "Điều chỉnh thường"}</Descriptions.Item>
        <Descriptions.Item label="Lý do">{data.reason || "—"}</Descriptions.Item>
      </Descriptions>
      <div className="mt-4 flex justify-end gap-2">
        {onDelete && checkCanPermission(data, "delete") && (
          <Button danger onClick={() => onDelete(data)}>Xóa</Button>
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
