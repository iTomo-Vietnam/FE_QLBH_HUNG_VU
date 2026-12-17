import type { FilterItem } from "@/shared/interfaces/api";
import { AttributeType } from "@/modules/attribute/attribute.enum";
import React, { useState } from "react";
import { Button, Modal, Select, Table } from "antd";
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
} from "./components";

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
    handleCategoryChange,
    handleResetFilters,
  } =
    useIncomeExpenseHandlers({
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

  return (
    <div className="flex h-full w-full gap-3">
      <div className="flex h-full min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput value={keyword} onSearch={pageAction.handleSearch} maxWidth={300} />
            <Button onClick={() => setSummaryOpen(true)}>
              <span className="text-blue-600">Tổng thu {formatMoney(store.summary?.totalIncome ?? 0)}</span>
              <span className="text-red-600">Tổng chi {formatMoney(store.summary?.totalExpense ?? 0)}</span>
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
              enumFilters={[{
                label: "Loại phiếu",
                items: [{ key: IncomeExpenseType.INCOME, label: "Phiếu thu" }, { key: IncomeExpenseType.EXPENSE, label: "Phiếu chi" }],
                value: filterType,
                onChange: (value?: string) => handleFilterTypeChange?.(value),
              }]}
              filterContent={
                <div className="p-4">
                  <label htmlFor="income-expense-category" className="mb-2 block font-medium">Danh mục</label>
                  <Select id="income-expense-category" value={categoryId} allowClear showSearch optionFilterProp="label"
                    className="w-full" placeholder="Chọn danh mục" onChange={handleCategoryChange}
                    options={store.filterItems.map(item => ({ value: item.id, label: item.name }))} />
                </div>
              }
            />
            <CustomizeColumnButton tableKey="income-expense-table" />
            {handleOpenAdd && (
              <div className="flex items-center gap-2">
                <Button
                  type="primary"
                  className="!bg-emerald-600 hover:!bg-emerald-700"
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
        <Modal title="Thống kê thu chi" open={summaryOpen} onCancel={() => setSummaryOpen(false)} footer={null}>
          <Table<FilterItem> rowKey={(item) => `${item.type}:${item.id}`} size="small" pagination={false}
            dataSource={store.filterItems}
            columns={[
              { title: "Danh mục", dataIndex: "name" },
              { title: "Loại", render: (_value, item) => item.type === AttributeType.INCOME_CATEGORY ? "Thu" : "Chi" },
              { title: "Số tiền", dataIndex: "value", align: "right", render: (value: number) => formatMoney(value) },
            ]} />
        </Modal>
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
