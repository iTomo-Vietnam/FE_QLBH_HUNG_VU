import { ProductPickerSelect } from "@/modules/product/components/ProductPickerSelect";
import { Product } from "@/modules/product/product.model";
import { OrderType } from "../order.model";

interface Props {
  type: OrderType;
  onSelect: (product: Product) => void;
  placeholder?: string;
  className?: string;
  shortcutKey?: "F3" | "F7";
}

/** Ô chọn hàng của đơn: đơn bán hiện giá bán, đơn nhập hiện giá vốn. */
export const OrderProductSelect = ({ type, placeholder, ...rest }: Props) => {
  const isPurchase = type === OrderType.PURCHASE || type === OrderType.PURCHASE_RETURN;

  return (
    <ProductPickerSelect
      {...rest}
      priceKind={isPurchase ? "cost" : "sale"}
      usePurchaseUnit={isPurchase}
      placeholder={
        placeholder ||
        (isPurchase ? "Tìm mã hoặc tên hàng để nhập (F3)" : "Tìm mã hoặc tên hàng để bán (F3)")
      }
    />
  );
};
