import { Select } from "antd";
import { useEffect, useMemo, useState } from "react";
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

interface CommonInputProps {
  value: number;
  discountType: DiscountType;
  amount?: number;
  variant: OrderValueInputVariant;
  notRightAlign?: boolean;
  onChange: (value: number, type: DiscountType) => void;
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
  const initialType = discountValue === 0 ? DiscountType.AMOUNT : discountType;
  const [tempValue, setTempValue] = useState(discountValue);
  const [tempType, setTempType] = useState<DiscountType>(initialType);

  const isTax = type === "tax";
  const isPercent = tempType === DiscountType.PERCENT;

  const suggestions = useMemo(
    () => (isTax && !customTaxRate ? [5, 8, 10] : []),
    [isTax, customTaxRate],
  );

  useEffect(() => {
    setTempValue(discountValue);
    setTempType(discountValue === 0 ? DiscountType.AMOUNT : discountType);
  }, [discountValue, discountType]);

  const handleChange = (value: number, valueType: DiscountType) => {
    const nextType = value === 0 ? DiscountType.AMOUNT : valueType;
    setTempValue(value);
    setTempType(nextType);
    onChange?.(value, nextType);
  };

  const commonProps: CommonInputProps = {
    value: tempValue ?? 0,
    discountType: tempType,
    amount,
    variant,
    notRightAlign,
    onChange: handleChange,
  };

  if (isTax) {
    if (suggestions.length > 0) {
      return <TaxValueInput {...commonProps} suggestions={suggestions} borderNone={borderNone} />;
    }

    return <TaxCustomValueInput {...commonProps} borderNone={borderNone} />;
  }

  if (isPercent) {
    return <DiscountPercentInput {...commonProps} notRightAlign />;
  }

  return <DiscountAmountInput {...commonProps} />;
};

const getContainerClassName = (variant: OrderValueInputVariant) =>
  ({
    default: `rounded-md border border-gray-300 hover:border-primary ${CLASSNAME.inputHeight}`,
    borderless: CLASSNAME.inputHeight,
    underline: "border-b border-gray-300 hover:border-primary",
  })[variant];

const getTrailingPadding = (variant: OrderValueInputVariant) =>
  variant === "underline" ? "pl-2 pr-0" : "px-2";

const selectClassName = `w-14 shrink-0 ${CLASSNAME.inputHeight} !border-none !shadow-none`;

const ValueContainer: React.FC<{
  children: React.ReactNode;
  variant: OrderValueInputVariant;
  borderNone?: boolean;
}> = ({ children, variant, borderNone }) => (
  <div
    className={`flex w-full items-center overflow-hidden transition ${
      borderNone && variant === "default" ? "" : getContainerClassName(variant)
    } ${variant !== "underline" ? "rounded-md" : ""}`}
  >
    {children}
  </div>
);

const ValueSelect: React.FC<{
  value: DiscountType;
  onChange: (value: DiscountType) => void;
  className?: string;
}> = ({ value, onChange, className }) => (
  <Select
    value={value}
    onChange={onChange}
    options={[
      { value: DiscountType.PERCENT, label: "%" },
      { value: DiscountType.AMOUNT, label: "đ" },
    ]}
    variant="borderless"
    suffixIcon={null}
    className={
      selectClassName + " [&_.ant-select-selector]:!px-1" + (className ? ` ${className}` : "")
    }
  />
);

const AmountDisplay: React.FC<{
  amount: number;
  variant: OrderValueInputVariant;
}> = ({ amount, variant }) => (
  <div
    className={`min-w-0 flex-1 font-medium text-right text-secondary ${getTrailingPadding(variant)}`}
  >
    {formatMoney(amount) || 0}
  </div>
);

// 1. Tax có suggestions: Select chọn trực tiếp mức VAT.
const TaxValueInput: React.FC<
  CommonInputProps & { suggestions: number[]; borderNone?: boolean }
> = ({ value, discountType, amount, variant, suggestions, onChange, borderNone }) => {
  const isAmount = discountType === DiscountType.AMOUNT;

  const options = [
    ...suggestions.map((rate) => ({
      value: `percent:${rate}`,
      label: (
        <div className="flex w-full items-center justify-between">
          <span>{rate}</span>
          <span>%</span>
        </div>
      ),
    })),
    { value: "amount", label: "đ" },
  ];

  const selectedValue = isAmount ? "amount" : `percent:${value}`;

  return (
    <ValueContainer variant={variant} borderNone={borderNone}>
      <Select
        value={selectedValue}
        onChange={(selected: string) => {
          if (selected === "amount") {
            onChange(value, DiscountType.AMOUNT);
          } else {
            onChange(Number(selected.replace("percent:", "")), DiscountType.PERCENT);
          }
        }}
        options={options}
        variant="borderless"
        suffixIcon={null}
        className={selectClassName + " [&_.ant-select-selector]:!px-1"}
      />

      <div className="h-6 w-px bg-gray-300" />

      {isAmount ? (
        <InputMoney
          value={value || undefined}
          min={0}
          onChange={(nextValue) => onChange(nextValue || 0, DiscountType.AMOUNT)}
          variant="borderless"
          className={`min-w-0 flex-1 ${getTrailingPadding(variant)} [&_.ant-input-number-input]:text-right [&_.ant-input-number-input]:pr-0`}
          placeholder="Số tiền VAT"
        />
      ) : (
        <AmountDisplay amount={amount ?? 0} variant={variant} />
      )}
    </ValueContainer>
  );
};

// 2. Tax không suggestions: Select chọn % hoặc đ.
const TaxCustomValueInput: React.FC<CommonInputProps & { borderNone?: boolean }> = ({
  value,
  discountType,
  amount,
  variant,
  onChange,
  borderNone,
}) => {
  const isAmount = discountType === DiscountType.AMOUNT;

  return (
    <ValueContainer variant={variant} borderNone={borderNone}>
      <ValueSelect value={discountType} onChange={(nextType) => onChange(value, nextType)} />

      <div className="h-6 w-px bg-gray-300" />

      {isAmount ? (
        <InputMoney
          value={value || undefined}
          min={0}
          onChange={(nextValue) => onChange(nextValue || 0, DiscountType.AMOUNT)}
          variant="borderless"
          className={`min-w-0 flex-1 ${getTrailingPadding(variant)} [&_.ant-input-number-input]:text-right [&_.ant-input-number-input]:pr-0`}
          placeholder="Số tiền VAT"
        />
      ) : (
        <AmountDisplay amount={amount ?? 0} variant={variant} />
      )}
    </ValueContainer>
  );
};

// 3. Discount mode %: InputPercentage + Select + amount.
const DiscountPercentInput: React.FC<CommonInputProps> = ({
  value,
  amount,
  variant,
  notRightAlign,
  onChange,
}) => (
  <ValueContainer variant={variant}>
    <InputPercentage
      value={value || undefined}
      max={100}
      min={0}
      onChange={(nextValue) => onChange(nextValue || 0, DiscountType.PERCENT)}
      className="!w-8 [&_.ant-input-number-input]:px-1"
      placeholder="% giảm"
      variant="borderless"
      notRightAlign={notRightAlign}
    />

    <ValueSelect
      value={DiscountType.PERCENT}
      onChange={(nextType) => onChange(value, nextType)}
      className="!w-6"
    />

    <div className="h-6 w-px bg-gray-300" />

    <AmountDisplay amount={amount ?? 0} variant={variant} />
  </ValueContainer>
);

// 4. Discount mode đ: Select + InputMoney.
const DiscountAmountInput: React.FC<CommonInputProps> = ({
  value,
  variant,
  notRightAlign,
  onChange,
}) => (
  <ValueContainer variant={variant}>
    <ValueSelect value={DiscountType.AMOUNT} onChange={(nextType) => onChange(value, nextType)} />

    <div className="h-6 w-px bg-gray-300" />

    <InputMoney
      value={value || undefined}
      min={0}
      onChange={(nextValue) => onChange(nextValue || 0, DiscountType.AMOUNT)}
      variant="borderless"
      className={`min-w-0 flex-1 ${getTrailingPadding(variant)} [&_.ant-input-number-input]:text-right [&_.ant-input-number-input]:pr-0`}
      placeholder="Số tiền giảm"
      notRightAlign={notRightAlign}
    />
  </ValueContainer>
);
