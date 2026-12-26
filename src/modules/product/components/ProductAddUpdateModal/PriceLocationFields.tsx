import React from "react";
import { Col, Form, Row } from "antd";

import { AppSelect, FormSection, InputMoney, InputQuantity, Label } from "@/shared/components";
import { weightUnitOptions } from "@/shared/constants";
import { useGlobalData } from "@/shared/hooks/useGlobalData";
import { AttributeManagerMultipleSelect } from "@/modules/attribute/components/Select";
import { AttributeType } from "@/modules/attribute/attribute.enum";
import type { StoreProduct } from "../../product.model";
import { collectLocationsFromStoreProducts } from "../../product.util";
import { usePricePermission } from "../../usePricePermission";
import type { PartialProps } from ".";

/**
 * Giá và vị trí / trọng lượng. Giá vốn và vị trí là của chi nhánh đang thao tác,
 * dùng chung dữ liệu với tab Chi nhánh kinh doanh.
 */
export const PriceLocationFields: React.FC<PartialProps> = ({ form }) => {
  const { currentStore } = useGlobalData();
  const { canSalePrice, canCostPrice } = usePricePermission();
  const baseUnit = Form.useWatch("baseUnit", form);
  const storeProducts = Form.useWatch("storeProducts", form) || [];
  const storeProduct = storeProducts.find((item) => item?.storeId === currentStore?.id);
  const unitSuffix = (
    <span className="text-xs italic text-gray-400">VNĐ/{baseUnit?.name || "ĐVT"}</span>
  );

  // Chi nhánh chưa kinh doanh hàng này thì được thêm vào khi nhập giá vốn hoặc vị trí.
  const updateStoreProduct = (values: Partial<StoreProduct>) => {
    if (!currentStore) return;
    const items: Partial<StoreProduct>[] = form.getFieldValue("storeProducts") || [];
    const exists = items.some((item) => item?.storeId === currentStore.id);
    form.setFieldValue(
      "storeProducts",
      exists
        ? items.map((item) => (item?.storeId === currentStore.id ? { ...item, ...values } : item))
        : [
            ...items,
            {
              storeId: currentStore.id,
              store: currentStore,
              costPrice: 0,
              isSelling: true,
              locationIds: [],
              ...values,
            },
          ],
    );
  };

  return (
    <>
      {/* Không có quyền bán/hoàn hàng: ẩn giá bán nhưng giữ giá trị cũ khi lưu */}
      {!canSalePrice && <Form.Item name="salePrice" hidden />}
      {(canSalePrice || (canCostPrice && currentStore)) && (
        <FormSection title="Giá bán & Giá vốn">
          <Row gutter={[32, 0]}>
            {canSalePrice && (
              <Col xs={12}>
                <Form.Item name="salePrice" label={<Label title="Giá bán" required />}>
                  <InputMoney
                    notRightAlign
                    placeholder="Đơn giá theo ĐVT cơ bản"
                    suffix={unitSuffix}
                  />
                </Form.Item>
              </Col>
            )}
            {canCostPrice && currentStore && (
              <Col xs={12}>
                <Form.Item label={<Label title={`Giá vốn (${currentStore.name})`} />}>
                  <InputMoney
                    notRightAlign
                    placeholder="Giá vốn theo ĐVT cơ bản"
                    suffix={unitSuffix}
                    value={storeProduct?.costPrice}
                    onChange={(value) => updateStoreProduct({ costPrice: Number(value || 0) })}
                  />
                </Form.Item>
              </Col>
            )}
          </Row>
        </FormSection>
      )}

      <FormSection title="Vị trí & Trọng lượng">
        <Row gutter={[32, 0]}>
          {currentStore && (
            <Col xs={12}>
              <Form.Item label={<Label title={`Vị trí (${currentStore.name})`} />}>
                <AttributeManagerMultipleSelect
                  query={{ storeId: currentStore.id }}
                  type={AttributeType.LOCATION}
                  value={storeProduct?.locationIds || []}
                  defaultData={storeProduct && collectLocationsFromStoreProducts(storeProduct)}
                  onChangeData={(locations) =>
                    updateStoreProduct({
                      locationIds: locations.map((location) => location.id),
                      locations: locations.map((location) => ({
                        locationId: location.id,
                        location,
                      })) as StoreProduct["locations"],
                    })
                  }
                />
              </Form.Item>
            </Col>
          )}
          <Col xs={12}>
            <div className="flex w-full items-end">
              <Form.Item
                name="weight"
                className="w-[calc(100%-64px)]"
                label={<Label title="Trọng lượng" />}
              >
                <InputQuantity
                  notRightAlign
                  className="rounded-e-none"
                  placeholder="Trọng lượng theo ĐVT"
                />
              </Form.Item>
              <Form.Item name="weightUnit" className="w-16">
                <AppSelect
                  options={weightUnitOptions}
                  className="!w-full [&_.ant-select-selector]:rounded-s-none"
                  suffixIcon={null}
                  allowClear={false}
                />
              </Form.Item>
            </div>
          </Col>
        </Row>
      </FormSection>
    </>
  );
};
