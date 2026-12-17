// import { Select } from "antd";
// import { useEffect, useState } from "react";
// import { InputMoney } from "./InputMoney";
// import { InputPercentage } from "./InputPercentage";
// import { DiscountType } from "@/shared/constants/enum";
// import { CLASSNAME } from "@/shared/constants/ui";
// import { formatMoney } from "@/shared/utils";

// export type OrderValueInputType = "discount" | "tax";

// interface Props {
//   discountValue?: number | null;
//   discountType?: DiscountType;
//   type?: OrderValueInputType;
//   customTaxRate?: boolean;
//   notRightAlign?: boolean;
//   borderNone?: boolean;
//   amount?: number;
//   onChange?: (discountValue: number, discountType: DiscountType) => void;
// }

// export const OrderValueInput: React.FC<Props> = ({
//   discountValue = 0,
//   discountType = DiscountType.AMOUNT,
//   type = "discount",
//   notRightAlign,
//   customTaxRate = false,
//   borderNone,
//   amount,
//   onChange,
// }) => {
//   const [tempValue, setTempValue] = useState(discountValue);
//   const [tempType, setTempType] = useState<DiscountType>(discountType);
//   const isTax = type === "tax";

//   useEffect(() => {
//     setTempValue(discountValue);
//     setTempType(discountType);
//   }, [discountValue, discountType]);

//   const triggerChange = (value: number, valueType: DiscountType) => {
//     setTempValue(value);
//     setTempType(valueType);
//     onChange?.(value, valueType);
//   };

//   return (
//     <div className="relative">
//       <div
//         className={`flex w-full items-center overflow-hidden rounded-md transition ${CLASSNAME.inputHeight} ${
//           borderNone ? CLASSNAME.inputHeight : "border border-gray-300 hover:border-primary"
//         }`}
//       >
//         <Select
//           value={tempType === DiscountType.PERCENT ? DiscountType.PERCENT : DiscountType.AMOUNT}
//           onChange={(value) => triggerChange(tempValue || 0, value)}
//           options={[
//             { value: DiscountType.PERCENT, label: "%" },
//             { value: DiscountType.AMOUNT, label: "đ" },
//           ]}
//           variant="borderless"
//           suffixIcon={null}
//           className={`!w-9 shrink-0 !${CLASSNAME.inputHeight} !border-none !shadow-none`}
//         />

//         <div className="h-6 w-px bg-gray-300" />
//         {tempType === DiscountType.PERCENT ? (
//           <InputPercentage
//             value={tempValue || undefined}
//             max={100}
//             min={0}
//             suggestions={isTax && !customTaxRate ? [5, 8, 10] : undefined}
//             onChange={(value) => triggerChange(value || 0, DiscountType.PERCENT)}
//             className="!rounded-none !border-none !shadow-none !ring-0"
//             placeholder={isTax ? "% VAT" : "% giảm"}
//             variant="borderless"
//             notRightAlign={notRightAlign}
//           />
//         ) : (
//           <InputMoney
//             value={tempValue || undefined}
//             min={0}
//             onChange={(value) => triggerChange(value || 0, DiscountType.AMOUNT)}
//             variant="borderless"
//             placeholder={isTax ? "Số tiền VAT" : "Số tiền giảm"}
//             notRightAlign={notRightAlign}
//           />
//         )}
//       </div>

//       {isTax && amount !== undefined && (
//         <div className="absolute -bottom-6 right-0 text-right text-gray-500">
//           Thành tiền: <span className="font-semibold">{formatMoney(amount) || 0}</span>
//         </div>
//       )}
//     </div>
//   );
// };

import { Select } from "antd";
import { useEffect, useState } from "react";
import { InputMoney } from "./InputMoney";
import { InputPercentage } from "./InputPercentage";
import { DiscountType } from "@/shared/constants/enum";
import { CLASSNAME } from "@/shared/constants/ui";
import { formatMoney } from "@/shared/utils";

export type OrderValueInputType = "discount" | "tax";
export type OrderValueInputVariant = "default" | "borderless" | "underline";

interface Props {
  discountValue?: number | null;
  discountType?: DiscountType;
  type?: OrderValueInputType;
  variant?: OrderValueInputVariant;
  customTaxRate?: boolean;
  notRightAlign?: boolean;
  borderNone?: boolean;
  amount?: number;
  onChange?: (discountValue: number, discountType: DiscountType) => void;
}

export const OrderValueInput: React.FC<Props> = ({
  discountValue = 0,
  discountType = DiscountType.AMOUNT,
  type = "discount",
  variant = "default",
  notRightAlign,
  customTaxRate = false,
  borderNone,
  amount,
  onChange,
}) => {
  const [tempValue, setTempValue] = useState(discountValue);
  const [tempType, setTempType] = useState<DiscountType>(discountType);

  const isTax = type === "tax";

  useEffect(() => {
    setTempValue(discountValue);
    setTempType(discountType);
  }, [discountValue, discountType]);

  const triggerChange = (value: number, valueType: DiscountType) => {
    setTempValue(value);
    setTempType(valueType);
    onChange?.(value, valueType);
  };

  const containerClassName = {
    default: `rounded-md border border-gray-300 hover:border-primary ${CLASSNAME.inputHeight}`,
    borderless: CLASSNAME.inputHeight,
    underline: "border-b border-gray-300 hover:border-primary",
  }[variant];

  return (
    <div className="relative">
      <div
        className={`flex w-full items-center overflow-hidden transition ${
          borderNone && variant === "default" ? "" : containerClassName
        } ${variant !== "underline" ? "rounded-md" : ""}`}
      >
        <Select
          value={tempType === DiscountType.PERCENT ? DiscountType.PERCENT : DiscountType.AMOUNT}
          onChange={(value) => triggerChange(tempValue || 0, value)}
          options={[
            { value: DiscountType.PERCENT, label: "%" },
            { value: DiscountType.AMOUNT, label: "đ" },
          ]}
          variant="borderless"
          suffixIcon={null}
          className={`!w-9 shrink-0 !${CLASSNAME.inputHeight} !border-none !shadow-none`}
        />

        <div className="h-6 w-px bg-gray-300" />

        {tempType === DiscountType.PERCENT ? (
          <InputPercentage
            value={tempValue || undefined}
            max={100}
            min={0}
            suggestions={isTax && !customTaxRate ? [5, 8, 10] : undefined}
            onChange={(value) => triggerChange(value || 0, DiscountType.PERCENT)}
            className={variant === "underline" ? "[&_.ant-select-selector]:!px-0" : ""}
            placeholder={isTax ? "% VAT" : "% giảm"}
            variant="borderless"
            notRightAlign={notRightAlign}
          />
        ) : (
          <InputMoney
            value={tempValue || undefined}
            min={0}
            onChange={(value) => triggerChange(value || 0, DiscountType.AMOUNT)}
            variant="borderless"
            className={variant === "underline" ? "[&_.ant-input-number-input]:!px-0 " : ""}
            placeholder={isTax ? "Số tiền VAT" : "Số tiền giảm"}
            notRightAlign={notRightAlign}
          />
        )}
      </div>

      {isTax && amount !== undefined && (
        <div className="absolute -bottom-6 right-0 text-right text-gray-500">
          Thành tiền: <span className="font-semibold">{formatMoney(amount) || 0}</span>
        </div>
      )}
    </div>
  );
};
