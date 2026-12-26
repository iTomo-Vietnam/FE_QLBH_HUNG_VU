import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "antd";
import { AppSelect, ProductImage } from "@/shared/components";
import { useAutoResetItem, useGlobalData, useRemoteSelect } from "@/shared/hooks";
import { MagnifyingGlassIcon, PlusIcon } from "@/shared/icons";
import { formatMoney, formatQuantity, getMainFile } from "@/shared/utils";
import { Product, ProductQuery } from "../product.model";
import { useProductStore } from "../product.store";
import { getCostPriceByStore, getDefaultPurchaseUnit } from "../product.util";
import { usePricePermission } from "../usePricePermission";
import { ProductAddUpdateModal } from "./ProductAddUpdateModal";

export type ProductPriceKind = "sale" | "cost" | "none";

interface Props {
  onSelect: (product: Product) => void;
  /** Loại giá hiển thị cạnh hàng hóa. */
  priceKind?: ProductPriceKind;
  /** Hiển thị ĐVT (và giá vốn) theo đơn vị nhập mặc định thay vì đơn vị cơ bản. */
  usePurchaseUnit?: boolean;
  showStock?: boolean;
  /** Cửa hàng để lấy giá vốn, tồn kho; mặc định là cửa hàng đang thao tác. */
  storeId?: string;
  query?: Partial<ProductQuery>;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  shortcutKey?: "F3" | "F7";
}

const InfoRow: React.FC<{ label: string; value: string; highlight?: boolean }> = ({
  label,
  value,
  highlight,
}) => (
  <div className="flex items-baseline justify-between gap-3 whitespace-nowrap">
    <span className="text-xs text-gray-500">{label}:</span>
    <span
      className={`text-base font-semibold leading-6 ${highlight ? "text-primary" : "text-gray-800"}`}
    >
      {value}
    </span>
  </div>
);

/** Ô tìm và chọn hàng hóa để đưa vào dòng phiếu, dùng chung cho mọi loại phiếu. */
export const ProductPickerSelect: React.FC<Props> = ({
  onSelect,
  priceKind = "none",
  usePurchaseUnit = false,
  showStock = true,
  storeId,
  query,
  placeholder = "Tìm mã hoặc tên hàng để thêm (F3)",
  className = "",
  disabled,
  shortcutKey = "F3",
}) => {
  const { currentStore } = useGlobalData();
  const { canCostPrice } = usePricePermission();
  const stockStoreId = storeId || currentStore?.id;
  const priceLabel =
    priceKind === "sale" ? "Giá bán" : priceKind === "cost" && canCostPrice ? "Giá vốn" : undefined;

  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useAutoResetItem<string>();
  const [addOpen, setAddOpen] = useState(false);
  const { errors, creating, create, newItem } = useProductStore({ isLocked: true }, () => {
    setAddOpen(false);
  });

  // Màn gọi thường truyền hàm mới mỗi lần render; giữ trong ref để hàng vừa tạo chỉ được thêm một lần.
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  });

  const queryKey = JSON.stringify(query || {});
  const buildParams = useCallback(
    ({ keyword, page, isLocked }: { keyword: string; page: number; isLocked: boolean }) =>
      ({ ...JSON.parse(queryKey), keyword, page, size: 20, isLocked }) as ProductQuery,
    [queryKey],
  );

  const [dropdownHeight, setDropdownHeight] = useState(() => Math.round(window.innerHeight * 0.9));
  useEffect(() => {
    const handleResize = () => setDropdownHeight(Math.round(window.innerHeight * 0.9));
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { finalList, setList, loading, setKeywordTemp, unlock, handlePopupScroll } =
    useRemoteSelect<Product, ProductQuery>({
      queryHook: useProductStore,
      buildParams,
      resetPageDeps: [queryKey, stockStoreId],
    });

  const focusSelect = () => {
    containerRef.current?.querySelector<HTMLInputElement>("input")?.focus();
  };

  useEffect(() => {
    if (!newItem) return;

    setList((items) =>
      items.some((item) => item.id === newItem.id) ? items : [newItem, ...items],
    );
    onSelectRef.current(newItem);
    setSelectedId(newItem.id);
    requestAnimationFrame(focusSelect);
  }, [newItem, setList, setSelectedId]);

  useEffect(() => {
    if (disabled) return;

    const handleShortcut = (event: KeyboardEvent) => {
      const isShortcut = event.key === shortcutKey;
      const isLegacyF = shortcutKey === "F3" && event.key.toLowerCase() === "f";
      const target = event.target as HTMLElement | null;
      const isEditing = Boolean(target?.closest("input, textarea, [contenteditable='true']"));

      if (
        (!isShortcut && !isLegacyF) ||
        (!isShortcut && isEditing) ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
      ) {
        return;
      }

      event.preventDefault();
      focusSelect();
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [disabled, shortcutKey]);

  const options = useMemo(
    () =>
      finalList.map((product) => {
        const unit = (usePurchaseUnit && getDefaultPurchaseUnit(product)) || product.baseUnit;
        const price =
          priceKind === "cost"
            ? getCostPriceByStore({ product, storeId: stockStoreId, unitId: unit?.id })
            : product.salePrice;
        const stock = stockStoreId
          ? product.stockMetadata?.byStore?.[stockStoreId]?.quantity
          : product.stockMetadata?.total?.quantity;
        // Tồn kho luôn tính theo đơn vị cơ bản, ghi rõ khi ĐVT đang hiển thị là đơn vị khác.
        const stockUnit =
          unit?.id !== product.baseUnit?.id && product.baseUnit ? ` ${product.baseUnit.name}` : "";

        return {
          value: product.id,
          title: `[${product.code}] ${product.name}`,
          label: (
            <div className="flex min-w-[560px] items-center gap-3 py-1">
              <ProductImage image={getMainFile(product.image)} size={62} shape="square" />
              <div className="min-w-0 flex-1">
                <div className="max-w-xs truncate text-wrap font-medium text-gray-800">
                  {product.name}
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
                  <span className="font-mono text-blue-600">{product.code}</span>
                  <span className="border-l border-gray-300 pl-2">ĐVT: {unit?.name || "-"}</span>
                </div>
              </div>
              {(priceLabel || showStock) && (
                <div className="flex min-w-[168px] shrink-0 flex-col">
                  {priceLabel && (
                    <InfoRow label={priceLabel} value={formatMoney(price) || "0"} highlight />
                  )}
                  {showStock && (
                    <InfoRow
                      label="Tồn kho"
                      value={`${formatQuantity(Number(stock)) || "0"}${stockUnit}`}
                    />
                  )}
                </div>
              )}
            </div>
          ),
        };
      }),
    [finalList, priceKind, priceLabel, showStock, stockStoreId, usePurchaseUnit],
  );

  return (
    <div ref={containerRef} className={`flex min-w-0 ${className}`}>
      <AppSelect
        value={selectedId}
        options={options}
        loading={loading}
        disabled={disabled}
        prefix={<MagnifyingGlassIcon className="z-10 w-4 h-4 md:w-5 md:h-5 text-[#747E76]" />}
        suffixIcon={null}
        placeholder={placeholder}
        listHeight={dropdownHeight}
        className={`!h-9 min-w-0 flex-1 ${create ? "rounded-e-none" : ""}`}
        popupMatchSelectWidth={false}
        filterOption={false}
        onSearch={setKeywordTemp}
        onPopupScroll={handlePopupScroll}
        onFocus={unlock}
        onChange={(productId) => {
          const product = finalList.find((item) => item.id === productId);
          setSelectedId(productId);
          if (product) {
            onSelect(product);
            requestAnimationFrame(focusSelect);
          }
        }}
      />
      {create && (
        <>
          <Button
            disabled={disabled}
            aria-label="Thêm hàng hóa mới"
            className="manager-btn z-0 flex h-9 !w-9 flex-shrink-0 translate-x-[-1px] items-center justify-center rounded-s-none bg-[#FAFAFA] p-0 hover:z-10"
            onClick={() => setAddOpen(true)}
          >
            <PlusIcon className="w-5 h-5" />
          </Button>
          <ProductAddUpdateModal
            open={addOpen}
            errors={errors}
            loading={creating}
            onAdd={create}
            onClose={() => setAddOpen(false)}
          />
        </>
      )}
    </div>
  );
};
