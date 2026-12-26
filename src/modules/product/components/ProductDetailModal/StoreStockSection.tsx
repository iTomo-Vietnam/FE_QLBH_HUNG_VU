import React from "react";
import { Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";

import { formatMoney, formatQuantity } from "@/shared/utils/number.util";
import { Product, StoreProduct } from "../../product.model";
import { collectLocationsFromStoreProducts } from "../../product.util";
import { usePricePermission } from "../../usePricePermission";

interface StoreStockRow {
  storeId: string;
  quantity: number;
  value: number;
  /** Trống khi chi nhánh còn tồn nhưng không còn kinh doanh hàng này. */
  storeProduct?: StoreProduct;
}

/** Tồn kho kèm giá vốn, vị trí và trạng thái kinh doanh của từng chi nhánh. */
export const StoreStockSection: React.FC<{ data: Product }> = ({ data }) => {
  const { canCostPrice } = usePricePermission();
  const { total, byStore = {} } = data.stockMetadata || {};
  const storeProducts = data.storeProducts || [];
  const storeIds = new Set([...storeProducts.map((item) => item.storeId), ...Object.keys(byStore)]);
  const rows: StoreStockRow[] = [...storeIds].map((storeId) => ({
    storeId,
    quantity: Number(byStore[storeId]?.quantity || 0),
    value: Number(byStore[storeId]?.value || 0),
    storeProduct: storeProducts.find((item) => item.storeId === storeId),
  }));

  const columns: ColumnsType<StoreStockRow> = [
    {
      title: "Chi nhánh",
      key: "store",
      render: (_, { storeId, storeProduct }) => (
        <>
          <div className="font-medium text-gray-800">{storeProduct?.store?.name || storeId}</div>
          {storeProduct?.store?.code && (
            <div className="text-xs text-gray-400">{storeProduct.store.code}</div>
          )}
        </>
      ),
    },
    {
      title: "Tồn kho",
      dataIndex: "quantity",
      align: "right",
      width: 120,
      render: (quantity) => formatQuantity(quantity) || "0",
    },
    ...(canCostPrice
      ? ([
          {
            title: "Giá vốn",
            key: "costPrice",
            align: "right",
            width: 140,
            render: (_, { storeProduct }) =>
              storeProduct ? formatMoney(storeProduct.costPrice) || "0" : "—",
          },
          {
            title: "Giá trị tồn",
            dataIndex: "value",
            align: "right",
            width: 160,
            render: (value) => formatMoney(value) || "0",
          },
        ] as ColumnsType<StoreStockRow>)
      : []),
    {
      title: "Vị trí",
      key: "locations",
      render: (_, { storeProduct }) =>
        (storeProduct &&
          collectLocationsFromStoreProducts(storeProduct)
            .map((location) => location.name)
            .join(", ")) || <span className="italic text-secondary">Chưa thiết lập</span>,
    },
    {
      title: "Trạng thái",
      key: "isSelling",
      width: 140,
      render: (_, { storeProduct }) =>
        storeProduct ? (
          <Tag color={storeProduct.isSelling ? "green" : "default"}>
            {storeProduct.isSelling ? "Đang bán" : "Ngừng bán"}
          </Tag>
        ) : (
          <Tag>Chưa cấu hình</Tag>
        ),
    },
  ];

  return (
    <section className="rounded-xl border border-gray-100 bg-white px-5 py-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-sm font-semibold text-gray-700">Tồn kho & Chi nhánh kinh doanh</h3>
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-sm text-gray-500">
          <span>
            Số lượng:{" "}
            <b className="text-base text-blue-600">{formatQuantity(total?.quantity) || "0"}</b>{" "}
            {data.baseUnit?.name}
          </span>
          {canCostPrice && (
            <span>
              Giá trị:{" "}
              <b className="text-base text-emerald-600">{formatMoney(total?.value) || "0"}</b>
            </span>
          )}
        </div>
      </div>
      <Table
        size="small"
        rowKey="storeId"
        columns={columns}
        dataSource={rows}
        pagination={false}
        scroll={{ x: "max-content" }}
        locale={{ emptyText: "Chưa cấu hình chi nhánh kinh doanh" }}
      />
    </section>
  );
};
