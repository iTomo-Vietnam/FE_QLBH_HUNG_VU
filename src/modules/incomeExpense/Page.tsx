import React, { useMemo, useState } from "react";
import { Button, Select, TreeSelect } from "antd";
import { ButtonFilter } from "@/shared/components/filters";
import { DateRangeFilter, Panel, SearchInput } from "@/shared/components";
import { usePageState } from "@/shared/hooks/usePageState";
import { useNotificationDetailNavigation } from "@/shared/hooks/useNotificationDetailNavigation";
import { formatMoney } from "@/shared/utils/number.util";
import { CustomizeColumnButton } from "@/shared/components";
import { SortOrder } from "@/shared/constants/enum";
import { IncomeExpense, IncomeExpenseType } from "./incomeExpense.model";
import { useIncomeExpenseStore } from "./incomeExpense.store";
import { useIncomeExpenseHandlers } from "./incomeExpense.handlers";
import { filterUses, rangerItems, sortItems } from "./filterItem";
import {
  IncomeExpenseAddUpdateModal,
  IncomeExpenseDetailModal,
  IncomeExpenseTable,
  SummaryModal,
} from "./components";
import { AttributeType } from "../attribute";

export const IncomeExpensePage: React.FC = () => {
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [filterType, setFilterType] = useState<IncomeExpenseType | undefined>();
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [openType, setOpenType] = useState<IncomeExpenseType>(IncomeExpenseType.INCOME);
  const {
    isFilterActive,
    keyword,
    page,
    size,
    sortBy,
    sortOrder,
    filter,
    ranger,
    reload,
    startAt,
    endAt,
    open,
    openDetail,
    rowData,
    setPage,
    setSize,
    setOpen,
    setOpenDetail,
    setRowData,
    pageAction,
  } = usePageState<IncomeExpense>({
    sortBy: "occurredAt",
    sortOrder: SortOrder.DESC,
    filterUses,
  });
  const store = useIncomeExpenseStore(
    {
      keyword,
      page,
      size,
      sortBy,
      sortOrder,
      startAt,
      endAt,
      reload,
      type: filterType,
      categoryId,
      ...filter,
      ...ranger,
    },
    pageAction.handleClose,
  );

  const {
    handleOpenAdd,
    handleOpenUpdate,
    handleOpenDetail,
    handleDelete,
    handleFilterTypeChange,
    handleResetFilters,
  } = useIncomeExpenseHandlers({
    create: store.create,
    update: store.update,
    remove: store.remove,
    getById: store.getById,
    setOpen,
    setOpenDetail,
    setRowData,
    setOpenType,
    setFilterType,
    setCategoryId,
    setPage,
    resetFilter: pageAction.resetFilter,
  });
  useNotificationDetailNavigation<IncomeExpense>(handleOpenDetail);

  const isFilterButtonActive = isFilterActive || Boolean(filterType || categoryId);
  const handleIncomeExpenseCategoryChange = (value?: string) => {
    setCategoryId(value);
    if (value) {
      const selected = store.filterItems.find((item) => item.id === value);
      setFilterType(selected?.type === AttributeType.INCOME_CATEGORY ? IncomeExpenseType.INCOME : IncomeExpenseType.EXPENSE);
    } else {
      setFilterType(undefined);
    }
    setPage(1);
  };

  const categoryTreeData = useMemo(
    () => [
      {
        title: (
          <div className="w-full flex items-center justify-between gap-3 font-semibold">
            <span>Danh mục thu</span>
            <span className="text-blue-600">{formatMoney(store.summary?.totalIncome ?? 0)}</span>
          </div>
        ),
        value: "income-root",
        selectable: false,
        children: store.filterItems
          .filter((item) => item.type === AttributeType.INCOME_CATEGORY)
          .map((item) => ({
            title: (
              <div className="w-full flex items-center justify-between gap-3">
                <span>{item.name}</span>
                <span className="text-blue-600">{formatMoney(item.value ?? 0)}</span>
              </div>
            ),
            value: item.id,
          })),
      },
      {
        title: (
          <div className="w-full flex items-center justify-between gap-3 font-semibold">
            <span>Danh mục chi</span>
            <span className="text-red-600">{formatMoney(store.summary?.totalExpense ?? 0)}</span>
          </div>
        ),
        value: "expense-root",
        selectable: false,
        children: store.filterItems
          .filter((item) => item.type === AttributeType.EXPENSE_CATEGORY)
          .map((item) => ({
            title: (
              <div className="w-full flex items-center justify-between gap-3">
                <span>{item.name}</span>
                <span className="text-red-600">{formatMoney(item.value ?? 0)}</span>
              </div>
            ),
            value: item.id,
          })),
      },
    ],
    [store.filterItems, store.summary],
  );

  return (
    <div className="flex h-full w-full gap-3">
      <div className="flex h-full min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SearchInput value={keyword} onSearch={pageAction.handleSearch} maxWidth={300} />
            <Button onClick={() => setSummaryOpen(true)}>
              <span className="text-blue-600 font-semibold">
                Tổng thu {formatMoney(store.summary?.totalIncome ?? 0)}
              </span>
              <div className="flex h-full border-r"></div>
              <span className="text-red-600 font-semibold">
                Tổng chi {formatMoney(store.summary?.totalExpense ?? 0)}
              </span>
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <DateRangeFilter
              startDate={startAt}
              endDate={endAt}
              onRangeChange={pageAction.handleDateRangerChange}
            />
            <ButtonFilter
              filterActive={isFilterButtonActive}
              sortItems={sortItems}
              sortValue={{ sortBy, sortOrder }}
              onSortChange={pageAction.handleSortChange}
              rangerItems={rangerItems}
              rangerValue={ranger}
              onRangerChange={pageAction.handleRangerChange}
              filterUses={filterUses}
              onClearFilter={handleResetFilters}
              enumFilters={[
                {
                  label: "Loại phiếu",
                  items: [
                    { key: IncomeExpenseType.INCOME, label: "Phiếu thu" },
                    { key: IncomeExpenseType.EXPENSE, label: "Phiếu chi" },
                  ],
                  value: filterType,
                  onChange: (value?: string) => handleFilterTypeChange?.(value),
                },
              ]}
              filterContent={
                <div className="p-4">
                  <label htmlFor="income-expense-category" className="mb-2 block font-medium">
                    Danh mục
                  </label>
                  <TreeSelect
                    id="income-expense-category"
                    value={categoryId}
                    allowClear
                    showSearch
                    treeDefaultExpandAll={true}
                    treeNodeFilterProp="title"
                    className="w-full"
                    placeholder="Chọn danh mục"
                    onChange={handleIncomeExpenseCategoryChange}
                    treeData={categoryTreeData}
                    treeLine
                    treeExpandAction="click"
                  />
                </div>
              }
            />
            <CustomizeColumnButton tableKey="income-expense-table" />
            {handleOpenAdd && (
              <div className="flex items-center gap-2">
                <Button
                  type="primary"
                  className="!bg-blue-600 hover:!bg-blue-700"
                  onClick={() => handleOpenAdd(IncomeExpenseType.INCOME)}
                >
                  + Phiếu thu
                </Button>
                <Button
                  danger
                  type="primary"
                  onClick={() => handleOpenAdd(IncomeExpenseType.EXPENSE)}
                >
                  + Phiếu chi
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row">
          <Panel className="min-h-0 min-w-0 flex-1 p-1">
            <IncomeExpenseTable
              dataSource={store.data}
              loading={store.loading}
              pagination={store.pagination}
              setPage={setPage}
              setSize={setSize}
              onViewDetail={handleOpenDetail}
            />
          </Panel>
        </div>

        <IncomeExpenseAddUpdateModal
          open={open}
          editData={rowData}
          type={openType}
          errors={store.errors}
          loading={store.creating || store.updating}
          onAdd={store.create}
          onEdit={store.update}
          onClose={() => pageAction.handleClose(false)}
        />
        <SummaryModal
          open={summaryOpen}
          onClose={() => setSummaryOpen(false)}
          data={store.filterItems}
          totalIncome={store.summary?.totalIncome ?? 0}
          totalExpense={store.summary?.totalExpense ?? 0}
        />
        <IncomeExpenseDetailModal
          open={openDetail}
          data={rowData}
          onClose={pageAction.handleClose}
          onOpenUpdate={handleOpenUpdate}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
};

export default IncomeExpensePage;
