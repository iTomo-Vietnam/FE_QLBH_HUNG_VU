import type { DebtAdjustmentFilterItem } from "./components/Filter";
import React from "react";
import { Button, Modal, Select, Table } from "antd";
import { DateRangeFilter, Panel, SearchInput } from "@/shared/components";
import { ButtonFilter } from "@/shared/components/filters";
import { usePageState } from "@/shared/hooks/usePageState";
import { formatMoney } from "@/shared/utils/number.util";
import { CustomizeColumnButton } from "@/shared/components";
import { DebtSide, SortOrder } from "@/shared/constants/enum";
import { DebtAdjustment } from "./debtAdjustment.model";
import { useDebtAdjustmentStore } from "./debtAdjustment.store";
import { useDebtAdjustmentHandlers } from "./debtAdjustment.handlers";
import { filterUses, rangerItems, sortItems } from "./filterItem";
import {
  DebtAdjustmentAddUpdateModal,
  DebtAdjustmentDetailModal,
  DebtAdjustmentTable,
} from "./components";
import { useNotificationDetailNavigation } from "@/shared/hooks/useNotificationDetailNavigation";

export const DebtAdjustmentPage: React.FC = () => {
  const [summaryOpen, setSummaryOpen] = React.useState(false);
  const [filterSide, setFilterSide] = React.useState<DebtSide | undefined>();
  const [partnerGroupId, setPartnerGroupId] = React.useState<string | undefined>();
  const [openSide, setOpenSide] = React.useState<DebtSide>(DebtSide.RECEIVABLE);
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
  } = usePageState<DebtAdjustment>({
    sortBy: "occurredAt",
    sortOrder: SortOrder.DESC,
    filterUses,
  });
  const store = useDebtAdjustmentStore(
    {
      keyword,
      page,
      size,
      sortBy,
      sortOrder,
      startAt,
      endAt,
      side: filterSide,
      partnerGroupId,
      reload,
      ...filter,
      ...ranger,
    },
    pageAction.handleClose,
  );
  const {
    handleOpenAdd,
    handleEdit,
    handleDetail,
    handleDelete,
    handleSelectSide,
    handleSelectGroup,
    handleResetFilters,
  } = useDebtAdjustmentHandlers({
    update: store.update,
    remove: store.remove,
    getById: store.getById,
    setOpen,
    setOpenDetail,
    setRowData,
    setOpenSide,
    setFilterSide,
    setPartnerGroupId,
    setPage,
  });
  useNotificationDetailNavigation<DebtAdjustment>(handleDetail);

  return (
    <div className="flex h-full w-full gap-3">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput value={keyword} onSearch={pageAction.handleSearch} maxWidth={300} />
            <Button onClick={() => setSummaryOpen(true)}>
              <span className="text-blue-600">Điều chỉnh nợ phải thu {formatMoney(store.summary?.totalReceivable ?? 0)}</span>
              <span className="text-red-600">Điều chỉnh nợ phải trả {formatMoney(store.summary?.totalPayable ?? 0)}</span>
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DateRangeFilter
              startDate={startAt}
              endDate={endAt}
              onRangeChange={pageAction.handleDateRangerChange}
            />
            <ButtonFilter
              filterActive={isFilterActive || Boolean(filterSide || partnerGroupId)}
              sortItems={sortItems}
              sortValue={{ sortBy, sortOrder }}
              onSortChange={pageAction.handleSortChange}
              rangerItems={rangerItems}
              rangerValue={ranger}
              onRangerChange={pageAction.handleRangerChange}
              filterUses={filterUses}
              onClearFilter={() => { handleResetFilters?.(); pageAction.resetFilter(); }}
              enumFilters={[{
                label: "Loại công nợ",
                items: [{ key: DebtSide.RECEIVABLE, label: "Nợ phải thu" }, { key: DebtSide.PAYABLE, label: "Nợ phải trả" }],
                value: filterSide,
                onChange: (value?: string) => value ? handleSelectSide?.(value as DebtSide) : handleResetFilters?.(),
              }]}
              filterContent={
                <div className="p-4">
                  <label htmlFor="debt-adjustment-group" className="mb-2 block font-medium">Nhóm đối tác</label>
                  <Select id="debt-adjustment-group" value={partnerGroupId && filterSide ? `${filterSide}:${partnerGroupId}` : undefined}
                    allowClear showSearch optionFilterProp="label" className="w-full" placeholder="Chọn nhóm đối tác"
                    onChange={(value?: string) => {
                      if (!value) { handleResetFilters?.(); return; }
                      const [side, group] = value.split(":");
                      handleSelectGroup?.(side as DebtSide, group);
                    }}
                    options={(store.filterItems as DebtAdjustmentFilterItem[]).map(item => ({
                      value: `${item.side}:${item.partnerGroupId}`,
                      label: `${item.side === DebtSide.RECEIVABLE ? "Phải thu" : "Phải trả"} · ${item.name}`,
                    }))} />
                </div>
              }
            />
            <CustomizeColumnButton tableKey="debt-adjustment-table" />
            {store.create && (
              <div className="flex items-center gap-2">
                <Button
                  type="primary"
                  className="!bg-blue-600 hover:!bg-blue-700"
                  onClick={() => handleOpenAdd(DebtSide.RECEIVABLE)}
                >
                  ĐC nợ phải thu
                </Button>
                <Button
                  type="primary"
                  className="!bg-orange-500 hover:!bg-orange-600"
                  onClick={() => handleOpenAdd(DebtSide.PAYABLE)}
                >
                  ĐC nợ phải trả
                </Button>
              </div>
            )}
          </div>
        </div>
        <Panel className="min-h-0 min-w-0 flex-1 p-1">
          <DebtAdjustmentTable
            dataSource={store.data}
            loading={store.loading}
            pagination={store.pagination}
            setPage={setPage}
            setSize={setSize}
            onViewDetail={handleDetail}
          />
        </Panel>
      </div>
      <DebtAdjustmentAddUpdateModal
        open={open}
        editData={rowData}
        side={openSide}
        errors={store.errors}
        loading={store.creating || store.updating}
        onAdd={store.create}
        onEdit={store.update}
        onClose={() => pageAction.handleClose(false)}
      />
      <Modal title="Thống kê điều chỉnh công nợ" open={summaryOpen} onCancel={() => setSummaryOpen(false)} footer={null}>
        <Table<DebtAdjustmentFilterItem> rowKey={(item) => `${item.type}:${item.id}`} size="small" pagination={false}
          dataSource={store.filterItems as DebtAdjustmentFilterItem[]}
          columns={[
            { title: "Nhóm đối tác", dataIndex: "name" },
            { title: "Loại", render: (_value, item) => item.side === DebtSide.RECEIVABLE ? "Phải thu" : "Phải trả" },
            { title: "Số tiền", dataIndex: "value", align: "right", render: (value: number) => formatMoney(value) },
          ]} />
      </Modal>
      <DebtAdjustmentDetailModal
        open={openDetail}
        data={rowData}
        onClose={pageAction.handleClose}
        onOpenUpdate={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default DebtAdjustmentPage;
