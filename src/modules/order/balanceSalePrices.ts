import type { PosLine } from "./components/OrderLineTable";
import type { CachedOrder } from "@/shared/stores/orderCache.slice";
import { calculateLineVat } from "./lineVat";

export const balanceSalePrices = (
  lines: PosLine[],
  targets: number[],
  order: CachedOrder,
  taxRates: number[] = lines.map(line => Number(line.taxRate || 0)),
) => {
  const linesWithRates = lines.map((line, index) => ({ ...line, taxRate: taxRates[index] }));
  const calculate = (items: PosLine[]) => calculateLineVat(items, order.discountType, order.discountValue);
  const initial = calculate(linesWithRates);
  if (targets.every((amount, i) => amount === initial.amounts[i].totalAmount)) {
    return { lines: linesWithRates, amounts: initial.amounts };
  }
  const net = targets.map((target, i) => target / (1 + Number(taxRates[i] || 0) / 100));
  const totalNet = net.reduce((sum, value) => sum + value, 0);
  const discount = Math.max(0, Number(order.discountValue || 0));
  if (order.discountType === "percent" && discount >= 100 && totalNet > 0) return null;

  // Với giảm tiền cố định, tổng trước giảm bằng tổng sau giảm cộng chiết khấu.
  // Vì chiết khấu chia theo tỷ trọng, mọi dòng đều có cùng hệ số quy ngược.
  const factor = order.discountType === "percent"
    ? (discount < 100 ? 1 / (1 - discount / 100) : 1)
    : (totalNet > 0 ? 1 + discount / totalNet : 0);
  const adjusted = linesWithRates.map((line, i) => {
    const unitPrice = line.quantity > 0
      ? Math.round(net[i] * factor / line.quantity * 100) / 100
      : 0;
    return { ...line, unitPrice, subTotal: line.quantity * unitPrice };
  });
  const totals = calculate(adjusted);
  return { lines: adjusted, amounts: totals.amounts };
};
