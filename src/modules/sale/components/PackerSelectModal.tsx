import { CheckCircleFilled } from "@ant-design/icons";
import { Button, Empty, Modal, Spin } from "antd";
import React, { useEffect, useState } from "react";

import { useGlobalData } from "@/shared/hooks/useGlobalData";
import { usePackersQuery } from "../store";

export interface PackerSelection {
  packerId: string | null;
  notifyAllPackers: boolean;
}

interface Props {
  open: boolean;
  loading?: boolean;
  /** Người được chọn sẵn; bỏ trống thì chọn người đầu tiên trong danh sách. */
  defaultPackerId?: string | null;
  onSubmit: (selection: PackerSelection) => void;
  onClose: () => void;
}

/** Chọn người soạn để gửi thông báo khi lên đơn bán. */
export const PackerSelectModal: React.FC<Props> = ({
  open,
  loading,
  defaultPackerId,
  onSubmit,
  onClose,
}) => {
  const { currentStore, info } = useGlobalData();
  const { data, isLoading } = usePackersQuery(currentStore?.id, open);
  const packers = data?.data;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !packers) return;
    const preferred = packers.find((user) => user.id === defaultPackerId) || packers[0];
    setSelectedId(preferred?.id || null);
  }, [defaultPackerId, open, packers]);

  return (
    <Modal
      open={open}
      centered
      width={640}
      title="Gửi đơn cho kho soạn hàng"
      onCancel={onClose}
      footer={
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Đóng</Button>
          <Button
            loading={loading}
            onClick={() => onSubmit({ packerId: selectedId, notifyAllPackers: true })}
          >
            Gửi thông báo tất cả
          </Button>
          <Button
            type="primary"
            loading={loading}
            onClick={() => onSubmit({ packerId: selectedId, notifyAllPackers: false })}
          >
            Gửi thông báo
          </Button>
        </div>
      }
    >
      <p className="mb-3 text-sm text-gray-500">
        Chọn người nhận thông báo. Người khác có quyền soạn hàng vẫn soạn được đơn này. Không chọn
        ai thì mọi người có quyền soạn đều nhận thông báo.
      </p>
      {isLoading ? (
        <div className="flex justify-center py-10">
          <Spin />
        </div>
      ) : !packers?.length ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Cửa hàng chưa có tài khoản nào có quyền soạn hàng. Đơn vẫn được lưu ở trạng thái chờ soạn."
        />
      ) : (
        <div className="grid max-h-[50vh] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
          {packers.map((user) => {
            const selected = user.id === selectedId;
            return (
              <button
                key={user.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedId(selected ? null : user.id)}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  selected
                    ? "border-primary bg-green-50"
                    : "border-gray-200 bg-white hover:border-primary"
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 font-semibold uppercase text-gray-600">
                  {user.name?.trim().split(/\s+/).pop()?.charAt(0) || "?"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-gray-800">
                    {user.name}
                    {user.id === info?.id && (
                      <span className="ml-1 font-normal text-gray-500">(bạn)</span>
                    )}
                  </span>
                  <span className="block truncate text-xs text-gray-500">
                    {user.phone || user.username}
                  </span>
                </span>
                {selected && <CheckCircleFilled className="text-lg text-primary" />}
              </button>
            );
          })}
        </div>
      )}
    </Modal>
  );
};
