import { useMemo } from "react";
import { Segmented } from "antd";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { PartialFilterProps } from "@/shared/interfaces";
import { GenericFilter } from "./GenericFilter";
import { Fund, FundType, fundTypeOptions } from "@/modules/fund/fund.model";
import { FundMultipleSelect } from "@/modules/fund/components/Select";

interface FundFilterProps extends PartialFilterProps<Fund> {
  fundType?: FundType;
  setFundType?: (type?: FundType) => void;
}

export const FundFilter: React.FC<FundFilterProps> = ({ data, setData, fundType, setFundType }) => {
  const value = data.map((item) => item.id);
  const query = useMemo(() => (fundType ? { type: fundType } : undefined), [fundType]);

  return (
    <div className="flex flex-col gap-2">
      <Segmented
        block
        options={[{ value: "", label: "Tất cả" }, ...fundTypeOptions]}
        value={fundType || ""}
        onChange={(type) => setFundType?.((type || undefined) as FundType | undefined)}
      />
      <GenericFilter<Fund>
        data={data}
        selectComponent={
          <FundMultipleSelect
            value={value}
            defaultData={data}
            prefix={<MagnifyingGlassIcon className="h-4" />}
            suffixIcon={null}
            placeholder="Tìm kiếm quỹ..."
            onChangeData={setData}
            query={query}
          />
        }
        renderItem={(item) => (
          <div className="flex min-w-0 flex-col w-[calc(100%-36px)]">
            <span className="truncate">{item.name}</span>
            <span className="truncate text-xs text-[#909090]">{item.code}</span>
          </div>
        )}
        onRemove={(id) => setData(data.filter((item) => item.id !== id))}
      />
    </div>
  );
};

export const BankFilter: React.FC<PartialFilterProps<Fund>> = ({ data, setData }) => {
  const value = data.map((item) => item.id);

  return (
    <GenericFilter<Fund>
      data={data}
      selectComponent={
        <FundMultipleSelect
          value={value}
          defaultData={data}
          prefix={<MagnifyingGlassIcon className="h-4" />}
          suffixIcon={null}
          placeholder="Tìm kiếm tài khoản ..."
          onChangeData={setData}
          query={{ type: FundType.BANK }}
        />
      }
      renderItem={(item) => (
        <div className="flex min-w-0 flex-col w-[calc(100%-36px)]">
          <span className="truncate">{item.name}</span>
          <span className="truncate text-xs text-[#909090]">{item.code}</span>
        </div>
      )}
      onRemove={(id) => setData(data.filter((item) => item.id !== id))}
    />
  );
};
