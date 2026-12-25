import { CheckCircleOutlined } from "@ant-design/icons";
import { App, Button, Checkbox, Progress, Result, Spin, Tag } from "antd";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getLineProduct } from "@/modules/purchase/purchase.util";
import { getData } from "@/shared/api/apiClient";
import { Panel } from "@/shared/components";
import { apiEndpoint } from "@/shared/constants/apiEndpoint";
import { privateRoutesName } from "@/shared/constants/routerName";
import { useGlobalData } from "@/shared/hooks/useGlobalData";
import { ApiResponse, BaseFailurePayload } from "@/shared/interfaces/api";
import { formatDateTimeDDMMYYYY } from "@/shared/utils/date.util";
import { formatQuantity } from "@/shared/utils/number.util";
import { SaleStatusTag } from "./components/Tag";
import { OrderStatus, Sale } from "./model";
import { useSaleStore } from "./store";

const SalePackingPage: React.FC = () => {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { modal } = App.useApp();
  const { currentStore, handleSetCurrentStore } = useGlobalData();
  const { pack, update } = useSaleStore({ isLocked: true });
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const { data, isLoading, error } = useQuery<ApiResponse<Sale>, BaseFailurePayload>({
    queryKey: ["sales", "packing", id, currentStore?.id],
    queryFn: () => getData<Sale>(`${apiEndpoint.order.sale}/${id}`),
    enabled: Boolean(id),
    refetchOnMount: "always",
  });
  const order = data?.data;

  useEffect(() => setCheckedIds([]), [id]);

  // Mở từ liên kết khi chưa chọn cửa hàng: thao tác soạn cần đúng cửa hàng của đơn.
  useEffect(() => {
    if (!currentStore && order?.store) handleSetCurrentStore(order.store, false);
  }, [currentStore, handleSetCurrentStore, order?.store]);

  const goToList = () => navigate(privateRoutesName.sale);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spin />
      </div>
    );
  }
  if (!order) {
    return (
      <Result
        status="warning"
        title="Không mở được đơn hàng"
        subTitle={error?.message || "Đơn hàng không tồn tại hoặc đã bị xóa."}
        extra={
          <Button type="primary" onClick={goToList}>
            Về danh sách
          </Button>
        }
      />
    );
  }

  const lines = order.lines || [];
  const isPending = order.status === OrderStatus.PENDING_PACKING;
  const canPack = Boolean(pack && order._actions?.pack?.can);
  const allChecked = lines.length > 0 && checkedIds.length === lines.length;
  const partner = order.partner || order.partnerSnapshot;
  const packerName = order.packer?.name || order.packerSnapshot?.name;

  const toggle = (lineId: string) =>
    setCheckedIds((ids) =>
      ids.includes(lineId) ? ids.filter((item) => item !== lineId) : [...ids, lineId],
    );

  const submit = async () => {
    if (!pack) return;
    setSaving(true);
    try {
      await pack(order.id);
    } catch {
      // Lỗi đã được thông báo trong store.
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = () => {
    if (allChecked) {
      void submit();
      return;
    }
    modal.confirm({
      centered: true,
      title: "Còn hàng chưa đánh dấu",
      content: `Còn ${lines.length - checkedIds.length} mặt hàng chưa đánh dấu đã soạn. Bạn vẫn muốn hoàn tất soạn đơn ${order.code}?`,
      okText: "Hoàn tất soạn",
      cancelText: "Kiểm tra lại",
      onOk: submit,
    });
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-5xl flex-col gap-3">
      <Panel className="shrink-0 !h-auto p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xl font-semibold">{order.code}</span>
          <SaleStatusTag value={order.status} />
          <span className="text-sm text-gray-500">{order.store?.name}</span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <Info label="Khách hàng" value={partner?.name || "Khách lẻ"} />
          <Info label="Người lên đơn" value={order.creatorSnapshot?.name} />
          <Info label="Ngày bán" value={formatDateTimeDDMMYYYY(order.orderAt)} />
          <Info
            label={isPending ? "Người được chọn soạn" : "Người soạn"}
            value={
              packerName &&
              (order.packedAt
                ? `${packerName} · ${formatDateTimeDDMMYYYY(order.packedAt)}`
                : packerName)
            }
          />
        </div>
        {order.note && (
          <div className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Ghi chú: {order.note}
          </div>
        )}
      </Panel>

      <Panel className="!h-auto min-h-0 flex-1 !overflow-y-auto">
        {lines.map((line, index) => {
          const product = getLineProduct(line);
          const lineId = line.id;
          const checked = checkedIds.includes(lineId);
          const stock = line.product?.stockMetadata?.byStore?.[order.storeId]?.quantity;
          const available = Number(stock || 0) / Number(line.conversionRateAtTime || 1);
          const isShort = isPending && available < Number(line.quantity || 0);
          return (
            <label
              key={lineId}
              className={`flex items-center gap-3 border-b border-gray-200 px-4 py-3 last:border-b-0 ${
                isPending && canPack ? "cursor-pointer" : ""
              } ${checked ? "bg-green-50" : ""}`}
            >
              {isPending && canPack ? (
                <Checkbox checked={checked} onChange={() => toggle(lineId)} />
              ) : (
                <span className="w-5 text-center text-sm text-gray-400">{index + 1}</span>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-medium text-gray-900">{product.name || "—"}</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                  <span className="font-mono text-blue-600">{product.code}</span>
                  {line.locationNames?.map((name) => (
                    <Tag key={name} color="purple" className="m-0">
                      {name}
                    </Tag>
                  ))}
                  {isPending && (
                    <span className={isShort ? "font-semibold text-red-600" : ""}>
                      Tồn: {formatQuantity(available) || "0"}
                    </span>
                  )}
                </div>
                {line.note && <div className="mt-1 text-xs italic text-slate-500">{line.note}</div>}
              </div>
              <div className="shrink-0 text-right">
                <span className="text-xl font-semibold text-gray-900">
                  {formatQuantity(Number(line.quantity)) || "0"}
                </span>
                <span className="ml-1 text-sm text-gray-500">{line.unitSnapshot?.name}</span>
              </div>
            </label>
          );
        })}
      </Panel>

      <div className="flex shrink-0 flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-white p-3">
        {isPending && canPack ? (
          <>
            <Checkbox
              checked={allChecked}
              indeterminate={checkedIds.length > 0 && !allChecked}
              onChange={(event) =>
                setCheckedIds(event.target.checked ? lines.map((line) => line.id) : [])
              }
            >
              Tất cả
            </Checkbox>
            <div className="min-w-32 flex-1">
              <Progress
                percent={lines.length ? (checkedIds.length / lines.length) * 100 : 0}
                format={() => `${checkedIds.length}/${lines.length}`}
              />
            </div>
          </>
        ) : (
          <span className="flex-1 text-sm text-gray-600">
            {isPending
              ? order._actions?.pack?.reason || "Bạn không có quyền soạn đơn hàng này."
              : order.status === OrderStatus.DRAFT
                ? "Đơn đã soạn xong, chờ thanh toán."
                : "Đơn không còn ở bước soạn hàng."}
          </span>
        )}
        <Button onClick={goToList}>Về danh sách</Button>
        {isPending && canPack && (
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            loading={saving}
            onClick={handleSubmit}
          >
            Hoàn tất soạn
          </Button>
        )}
        {order.status === OrderStatus.DRAFT && update && order._actions?.complete?.can && (
          <Button
            type="primary"
            onClick={() =>
              navigate(`${privateRoutesName.pos}?type=sale&editId=${order.id}`, {
                state: { order },
              })
            }
          >
            Thanh toán
          </Button>
        )}
      </div>
    </div>
  );
};

const Info: React.FC<{ label: string; value?: React.ReactNode }> = ({ label, value }) => (
  <div>
    <span className="text-gray-500">{label}: </span>
    <span className="font-medium text-gray-900">{value || "—"}</span>
  </div>
);

export default SalePackingPage;
