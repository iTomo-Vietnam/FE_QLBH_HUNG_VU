import type { PosLine } from "./components/OrderLineTable";
import type { CachedOrder } from "@/shared/stores/orderCache.slice";
import { calculateLineVat } from "./lineVat";

/**
 * Tính lại các dòng trong modal cân đối giá.
 * - Dòng không có `targets[i]`: giữ đơn giá, thành tiền tính theo VAT mới.
 * - Dòng có `targets[i]` (thành tiền đã sửa): quy ngược ra đơn giá.
 * Trả về null khi không thể đạt thành tiền mong muốn (giảm giá 100%).
 */
export const balanceSalePrices = (
  lines: PosLine[],
  targets: (number | undefined)[],
  order: Pick<CachedOrder, "discountType" | "discountValue">,
  taxRates: number[],
) => {
  const calculate = (items: PosLine[]) =>
    calculateLineVat(items, order.discountType, order.discountValue).amounts;
  const base = lines.map((line, i) => ({ ...line, taxRate: taxRates[i] }));
  const initial = calculate(base);
  const isEdited = (i: number) =>
    targets[i] !== undefined && targets[i] !== initial[i].totalAmount;
  if (!targets.some((_, i) => isEdited(i))) return { lines: base, amounts: initial };

  const net = initial.map(
    (amount, i) => (targets[i] ?? amount.totalAmount) / (1 + Number(taxRates[i] || 0) / 100),
  );
  const totalNet = net.reduce((sum, value) => sum + value, 0);
  const discount = Math.max(0, Number(order.discountValue || 0));
  const isPercent = order.discountType === "percent";
  if (isPercent && discount >= 100 && totalNet > 0) return null;

  // Giảm theo % (hoặc không giảm) thì các dòng độc lập, chỉ dòng được sửa đổi giá.
  // Giảm tiền cố định chia theo tỷ trọng: sửa một dòng làm đổi phần giảm của dòng khác,
  // nên quy ngược mọi dòng theo cùng hệ số để thành tiền các dòng còn lại giữ nguyên.
  const isIndependent = isPercent || discount === 0;
  const factor = isPercent
    ? discount < 100
      ? 1 / (1 - discount / 100)
      : 1
    : totalNet > 0
      ? 1 + discount / totalNet
      : 0;

  const adjusted = base.map((line, i) => {
    if (!(line.quantity > 0) || (isIndependent && !isEdited(i))) return line;
    const unitPrice = Math.round(((net[i] * factor) / line.quantity) * 100) / 100;
    return { ...line, unitPrice, subTotal: line.quantity * unitPrice };
  });
  return { lines: adjusted, amounts: calculate(adjusted) };
};
