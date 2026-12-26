import React from "react";
import { Tag } from "antd";
import { InfoField, ProductImage } from "@/shared/components";
import { formatDateTimeDDMMYYYY } from "@/shared/utils/date.util";
import { formatMoney, formatQuantity } from "@/shared/utils/number.util";
import { getMainFile } from "@/shared/utils/file.util";
import { Product } from "../../product.model";
import { useGlobalData } from "@/shared/hooks";
import { collectLocations } from "../../product.util";
import { usePricePermission } from "../../usePricePermission";

const ProductPriceHistoryList: React.FC<{ data: Product }> = ({ data }) => {
  const histories = data.priceHistories || [];

  if (!histories.length) return null;

  return (
    <section className="rounded-xl border border-gray-100 bg-white p-5">
      <h3 className="mb-3 text-sm font-semibold text-gray-700">Lịch sử giá vốn</h3>
      <div className="flex flex-col divide-y divide-gray-100">
        {histories.map((history) => (
          <div key={history.id} className="grid grid-cols-2 gap-3 py-3 text-sm md:grid-cols-4">
            <div>
              <p className="text-xs text-gray-400">Ngày</p>
              <p className="font-medium text-gray-700">
                {formatDateTimeDDMMYYYY(history.createdAt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Chi nhánh</p>
              <p className="font-medium text-gray-700">
                {history.store?.name || history.storeId || "Không xác định"}
              </p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xs text-gray-400">Giá vốn</p>
              <p className="font-medium text-gray-700">{formatMoney(history.costPrice) || "0"}</p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xs text-gray-400">Chênh lệch</p>
              <p
                className={
                  history.deltaCostPrice >= 0
                    ? "font-medium text-green-600"
                    : "font-medium text-red-500"
                }
              >
                {history.deltaCostPrice >= 0 ? "+" : ""}
                {formatMoney(history.deltaCostPrice) || "0"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const InfoTab: React.FC<{ data: Product }> = ({ data }) => {
  const { currentStore } = useGlobalData();
  const { canSalePrice, canCostPrice } = usePricePermission();
  const stockMetadata = data.stockMetadata;
  const stocksByStore = Object.entries(stockMetadata?.byStore || {});
  const storeNameById = new Map(
    (data.storeProducts || []).map((item) => [item.storeId, item.store?.name || item.storeId]),
  );
  const locations = collectLocations(data, currentStore?.id);

  return (
    <div className="flex flex-col gap-4 pt-2">
      <section className="rounded-xl border border-gray-100 bg-white p-5">
        <div className="flex flex-col gap-5 md:flex-row">
          <div className="flex shrink-0 flex-wrap gap-2 md:w-32 md:flex-col">
            {data.image?.length ? (
              data.image.map((image, index) => (
                <ProductImage
                  key={image.id || index}
                  image={image}
                  size={index === 0 ? 128 : 56}
                  shape="square"
                />
              ))
            ) : (
              <ProductImage image={getMainFile(data.image)} size={128} shape="square" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <InfoField label="Nhóm">{data.group?.name || data.groupId}</InfoField>
              <InfoField label="Thương hiệu">{data.brand?.name || data.brandId}</InfoField>
              <InfoField label="Đơn vị cơ bản">{data.baseUnit?.name || data.baseUnitId}</InfoField>
              {canSalePrice && (
                <InfoField label="Giá bán">
                  {formatMoney(data.salePrice) || "0"} / {data.baseUnit?.name || "ĐVT"}
                </InfoField>
              )}
              <InfoField label="Vị trí" className="col-span-2">
                {locations.map((location) => location.name).join(", ") || (
                  <span className="text-secondary italic">Chưa thiết lập</span>
                )}
              </InfoField>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-100 bg-white p-5">
        <h3 className="text-sm font-semibold text-gray-700">Mô tả sản phẩm</h3>
        <span>
          {data.description || <span className="text-secondary italic">Không có mô tả</span>}
        </span>
        <h3 className="mt-3 text-sm font-semibold text-gray-700">Ghi chú</h3>
        <span>{data.note || <span className="text-secondary italic">Không có ghi chú</span>}</span>
      </section>

      <section className="rounded-xl border border-gray-100 bg-white px-5 py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 className="text-sm font-semibold text-gray-700">Tồn kho hiện tại</h3>
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-sm text-gray-500">
            <span>
              Số lượng:{" "}
              <b className="text-base text-blue-600">
                {formatQuantity(stockMetadata?.total?.quantity) || "0"}
              </b>{" "}
              {data.baseUnit?.name}
            </span>
            <span>
              Giá trị:{" "}
              <b className="text-base text-emerald-600">
                {formatMoney(stockMetadata?.total?.value) || "0"}
              </b>
            </span>
          </div>
        </div>

        {stocksByStore.length > 1 && (
          <div className="mt-2 divide-y divide-gray-100 text-sm">
            {stocksByStore.map(([storeId, stock]) => (
              <div key={storeId} className="flex items-center gap-3 py-1.5">
                <span className="min-w-0 flex-1 truncate text-gray-700">
                  {storeNameById.get(storeId) || storeId}
                </span>
                <span className="w-24 text-right font-medium text-gray-700">
                  {formatQuantity(stock.quantity) || "0"}
                </span>
                <span className="w-32 text-right text-gray-500">
                  {formatMoney(stock.value) || "0"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {!!data.extraUnits?.length && (
        <section className="rounded-xl border border-gray-100 bg-white p-5">
          <h3 className="mb-3 text-sm font-semibold text-gray-700">Đơn vị quy đổi</h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {data.extraUnits.map((unit, index) => (
              <div key={unit.id || `${unit.unitId}-${index}`} className="rounded-lg bg-gray-50 p-3">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-sm font-medium text-gray-800">
                    {unit.unit?.name || unit.unitId}
                  </span>
                  {unit.isPurchaseUnit && <Tag color="orange">ĐVT nhập</Tag>}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  <InfoField label="Quy đổi">
                    1 {unit.unit?.name || "ĐVT"} = {formatQuantity(unit.conversionRate) || "0"}{" "}
                    {data.baseUnit?.name || "ĐVT"}
                  </InfoField>
                  {canSalePrice && (
                    <InfoField label="Giá bán">{formatMoney(unit.salePrice) || "0"}</InfoField>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {canCostPrice && <ProductPriceHistoryList data={data} />}
    </div>
  );
};
