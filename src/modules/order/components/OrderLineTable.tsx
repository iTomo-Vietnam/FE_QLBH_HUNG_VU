import { DeleteOutlined } from "@ant-design/icons";
import { Button, Input, InputNumber } from "antd";
import React from "react";

import { Product } from "@/modules/product/product.model";
import { ProductDetailButton } from "@/modules/product/components/ProductDetailButton";
import { collectUnits } from "@/modules/product/product.util";
import {
  AppSelect,
  InputMoney,
  InputPercentage,
  ProductImage,
  QuantityStepper,
} from "@/shared/components";
import { formatMoney, formatQuantity } from "@/shared/utils/number.util";
import { getMainFile, getMainImage } from "@/shared/utils";

export type PosLine = Record<string, any> & {
  id: string;
  productId: string;
  productSnapshot: { id: string; code: string; name: string };
  unitId?: string | null;
  unitSnapshot?: { id: string; name: string } | null;
  quantity: number;
  unitPrice: number;
  subTotal: number;
};

interface Props {
  lines: PosLine[];
  storeId?: string;
  lineAmounts?: { totalAmount: number }[];
  onTaxRateChange?: (id: string, taxRate: number) => void;
  onQuantityChange: (id: string, quantity: number | null) => void;
  onUnitChange: (id: string, unitId: string) => void;
  onUnitPriceChange: (id: string, unitPrice: number | null) => void;
  onNoteChange: (id: string, note: string) => void;
  onRemove: (id: string) => void;
  minQuantity?: number;
  maxQuantity?: (line: PosLine) => number | undefined;
  readOnly?: boolean;
}

export const OrderLineTable: React.FC<Props> = ({
  lines,
  storeId,
  lineAmounts,
  onTaxRateChange,
  onQuantityChange,
  onUnitChange,
  onUnitPriceChange,
  onNoteChange,
  onRemove,
  minQuantity = 1,
  maxQuantity,
  readOnly = false,
}) => {
  const sold = new Map<string, number>();
  if (storeId) {
    for (const line of lines) {
      sold.set(
        line.productId,
        (sold.get(line.productId) || 0) +
          Number(line.quantity || 0) * Number(line.conversionRateAtTime || 1),
      );
    }
  }
  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <table className="w-full min-w-[930px] table-auto border-collapse text-sm">
        <colgroup>
          <col style={{ width: 52 }} />
          <col style={{ width: 20 }} />
          <col style={{ width: 120 }} />
          <col style={{ width: 40 }} />
          <col style={{ minWidth: 260 }} />
          <col style={{ width: 80 }} />
          <col style={{ width: 120 }} />
          <col style={{ width: 130 }} />
          {lineAmounts && <col style={{ width: 80 }} />}
          <col style={{ width: 150 }} />
        </colgroup>
        <thead className="sticky top-0 z-10 border-b bg-white">
          <tr>
            <th className="px-1 py-2 text-center font-semibold text-slate-600">STT</th>
            <th />
            <th className="px-3 py-2 text-left font-semibold uppercase text-slate-600">Mã hàng</th>
            <th />
            <th className="px-3 py-2 text-left font-semibold uppercase text-slate-600">Tên hàng</th>
            <th className="px-3 py-2 text-left font-semibold uppercase text-slate-600">ĐVT</th>
            <th className="px-3 py-2 pr-10 text-right font-semibold uppercase text-slate-600">
              S.lượng
            </th>
            <th className="px-3 py-2 text-right font-semibold uppercase text-slate-600">Đơn giá</th>
            {lineAmounts && (
              <th className="px-3 py-2 text-right font-semibold uppercase text-slate-600">
                VAT (%)
              </th>
            )}
            <th className="px-3 py-2 text-right font-semibold uppercase text-slate-600">
              Thành tiền
            </th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => {
            const product = line.product as Product | undefined;
            const stock =
              storeId && product?.stockMetadata
                ? Number(product.stockMetadata.byStore?.[storeId]?.quantity || 0)
                : undefined;
            const units = product ? collectUnits(product, line.unit || line.unitSnapshot) : [];

            return (
              <tr
                key={line.id}
                className="border-b border-gray-200 align-top bg-white transition-all ease-in-out"
              >
                <td className="px-1 py-2 text-center text-gray-500">{index + 1}</td>
                <td className="px-0.5 py-1">
                  {!readOnly && (
                    <Button
                      type="text"
                      danger
                      title="Xóa hàng hóa"
                      icon={<DeleteOutlined />}
                      onClick={() => onRemove(line.id)}
                    />
                  )}
                </td>
                <td className="px-3 py-2 font-mono text-blue-600">
                  {product?.code || line.productSnapshot.code}
                </td>
                <td className="px-0.5 py-1 text-center">
                  <ProductImage shape="square" size={48} image={getMainFile(product?.image)} />
                </td>
                <td className="min-w-0 px-3 py-2">
                  <div className="flex items-center gap-1 font-medium text-gray-900">
                    <span>{product?.name || line.productSnapshot.name}</span>
                    <ProductDetailButton productId={line.productId} />
                  </div>
                  <Input
                    variant="borderless"
                    value={String(line.note || "")}
                    onChange={(event) => onNoteChange(line.id, event.target.value)}
                    disabled={readOnly}
                    placeholder="Ghi chú..."
                    className="!h-5 !w-full !p-0 !text-xs !italic"
                  />
                </td>
                <td className="min-w-0 px-0.5 py-1">
                  {units.length ? (
                    <AppSelect
                      value={line.unitId || undefined}
                      options={units.map((unit) => ({ value: unit.id, label: unit.name }))}
                      onChange={(unitId) => onUnitChange(line.id, unitId)}
                      disabled={readOnly}
                      className="w-full"
                    />
                  ) : (
                    <span className="px-2 text-gray-500">{line.unitSnapshot?.name || "-"}</span>
                  )}
                </td>
                <td className="px-0.5 py-1">
                  <QuantityStepper
                    min={minQuantity}
                    max={maxQuantity?.(line)}
                    allowInput
                    value={line.quantity}
                    onChange={(value) => onQuantityChange(line.id, value)}
                    disabled={readOnly}
                    className="w-full"
                  />
                  {stock !== undefined && stock < (sold.get(line.productId) || 0) && (
                    <div className="mt-1 text-center text-xs text-red-600">
                      Số lượng tồn:{" "}
                      {formatQuantity(stock / Number(line.conversionRateAtTime || 1)) || "0"}
                    </div>
                  )}
                  {maxQuantity?.(line) !== undefined && (
                    <div className="mt-0.5 text-center text-xs text-gray-500">
                      / {maxQuantity(line)}
                    </div>
                  )}
                </td>
                <td className="px-0.5 py-1">
                  <InputMoney
                    min={0}
                    value={Number(line.unitPrice || 0)}
                    onChange={(value) => onUnitPriceChange(line.id, value)}
                    disabled={readOnly}
                    className="w-full"
                  />
                </td>
                {lineAmounts && (
                  <td className="px-1 py-1 text-right">
                    {onTaxRateChange ? (
                      <InputPercentage
                        suggestions={[5, 8, 10]}
                        value={Number(line.taxRate || 0)}
                        onChange={(value) => onTaxRateChange(line.id, Number(value || 0))}
                      />
                    ) : (
                      `${line.taxRate || 0}%`
                    )}
                  </td>
                )}
                <td className="px-3 py-2 text-right font-semibold">
                  {formatMoney(
                    lineAmounts?.[index]?.totalAmount ??
                      Number(line.quantity || 0) * Number(line.unitPrice || 0),
                  ) || "0"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
