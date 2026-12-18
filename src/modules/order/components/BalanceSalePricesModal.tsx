import { Alert, InputNumber, Modal } from "antd";
import { useState } from "react";
import type { CachedOrder } from "@/shared/stores/orderCache.slice";
import { calculateLineVat } from "../lineVat";
import { balanceSalePrices } from "../balanceSalePrices";
import type { PosLine } from "./OrderLineTable";
import { InputMoney, InputPercentage, ProductImage } from "@/shared/components";
import { formatMoney, getMainFile } from "@/shared/utils";

interface Props {
  order: CachedOrder;
  lines: PosLine[];
  onApply: (lines: PosLine[]) => void;
  onClose: () => void;
}

export const BalanceSalePricesModal = ({ order, lines, onClose, onApply }: Props) => {
  const [taxRates, setTaxRates] = useState(() => lines.map((line) => Number(line.taxRate || 0)));
  const [targets, setTargets] = useState(() =>
    calculateLineVat(lines, order.discountType, order.discountValue).amounts.map(
      (line) => line.totalAmount,
    ),
  );
  const result = balanceSalePrices(lines, targets, order, taxRates);
  const hasDifference = result?.amounts.some((amount, i) => amount.totalAmount !== targets[i]);
  return (
    <Modal
      open
      title="Cân đối giá bán"
      width={1280}
      onCancel={onClose}
      okText="Áp dụng đơn giá"
      cancelText="Đóng"
      okButtonProps={{ disabled: !result }}
      onOk={() => {
        if (result) onApply(result.lines);
      }}
    >
      <div className="max-h-[60vh] overflow-auto">
        <table className="w-full min-w-[930px] table-auto border-collapse text-sm">
          <colgroup>
            <col style={{ width: 52 }} />
            <col style={{ width: 120 }} />
            <col style={{ width: 40 }} />
            <col style={{ minWidth: 260 }} />
            <col style={{ width: 80 }} />
            <col style={{ width: 120 }} />
            <col style={{ width: 130 }} />
            <col style={{ width: 90 }} />
            <col style={{ width: 150 }} />
          </colgroup>
          <thead>
            <tr>
              <th className="px-1 py-2 text-center font-semibold text-slate-600">STT</th>
              <th className="px-3 py-2 text-left font-semibold uppercase text-slate-600">
                Mã hàng
              </th>
              <th />
              <th className="px-3 py-2 text-left font-semibold uppercase text-slate-600">
                Tên hàng
              </th>
              <th className="px-3 py-2 text-left font-semibold uppercase text-slate-600">ĐVT</th>
              <th className="px-3 py-2 text-right font-semibold uppercase text-slate-600">
                S.lượng
              </th>
              <th className="px-3 py-2 text-right font-semibold uppercase text-slate-600">
                Đơn giá
              </th>
              <th className="px-3 py-2 text-right font-semibold uppercase text-slate-600">
                VAT (%)
              </th>
              <th className="px-3 py-2 text-right font-semibold uppercase text-slate-600">
                Thành tiền
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, i) => (
              <tr key={line.id} className="border-b">
                <td className="px-1 py-2 text-center text-gray-500">{i + 1}</td>
                <td className="px-3 py-2 font-mono text-blue-600">
                  {line.product?.code || line.productSnapshot.code}
                </td>
                <td className="px-0.5 py-1 text-center">
                  <ProductImage
                    shape="square"
                    size={48}
                    image={getMainFile((line.product?.code || line.productSnapshot)?.image)}
                  />
                </td>
                <td className="min-w-0 px-3 py-2 font-medium">
                  {line.product?.name || line.productSnapshot.name}
                </td>
                <td className="min-w-0 px-3 py-2">
                  {line.unit?.name || line.unitSnapshot?.name || "-"}
                </td>
                <td className="px-3 py-2 text-right">{line.quantity}</td>
                <td className="px-3 py-2 text-right">
                  {result && formatMoney(result.lines[i].unitPrice)}
                </td>
                <td className="px-3 py-2 text-right">
                  <InputPercentage
                    aria-label={`VAT ${line.productSnapshot.name}`}
                    suggestions={[5, 8, 10]}
                    value={taxRates[i]}
                    onChange={(value) =>
                      setTaxRates((current) =>
                        current.map((rate, j) => (j === i ? Number(value || 0) : rate)),
                      )
                    }
                  />
                </td>
                <td>
                  <InputMoney
                    aria-label={`Tiền cuối dòng ${line.productSnapshot.name}`}
                    min={0}
                    precision={2}
                    controls={false}
                    value={targets[i]}
                    onChange={(value) =>
                      setTargets((current) =>
                        current.map((old, j) => (j === i ? Number(value || 0) : old)),
                      )
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!result && (
        <Alert
          className="mt-3"
          type="error"
          message="Khi giảm giá 100%, tiền cuối dòng phải bằng 0."
        />
      )}
      {hasDifference && (
        <Alert
          className="mt-3"
          type="info"
          message="Đơn giá được làm tròn đến hai chữ số thập phân. Kiểm tra cột Tiền sau cân đối trước khi áp dụng."
        />
      )}
    </Modal>
  );
};
