import React from "react";
import { Modal } from "antd";
import { DailyOrderSnapshot } from "../dailyReport.model";
import { PaymentDetailContent } from "./PaymentDetailContent";

interface Props {
  row: DailyOrderSnapshot | null;
  onClose: () => void;
}

export const PaymentDetailModal: React.FC<Props> = ({ row, onClose }) => (
  <Modal
    open={Boolean(row)}
    title={row ? `Chi tiết thanh toán ${row.code}` : "Chi tiết thanh toán"}
    footer={null}
    onCancel={onClose}
    width={360}
  >
    {row && <PaymentDetailContent row={row} />}
  </Modal>
);
