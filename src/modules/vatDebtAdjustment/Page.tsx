import { CustomizeColumnButton } from "@/shared/components/table";
import React from "react";
import { AddButton, Panel, ButtonFilter, SearchInput } from "@/shared/components";
import { usePageState } from "@/shared/hooks/usePageState";
import { checkSelection } from "@/shared/utils/common.util";
import { SortOrder } from "@/shared/constants/enum";
import { VatDebtAdjustment } from "./vatDebtAdjustment.model";
import { useVatDebtAdjustmentStore } from "./vatDebtAdjustment.store";
import { useVatDebtAdjustmentHandlers } from "./vatDebtAdjustment.handlers";
import { filterUses, rangerItems, sortItems } from "./filterItem";
import {
  VatDebtAdjustmentAddUpdateModal,
  VatDebtAdjustmentDetailModal,
  VatDebtAdjustmentTable,
} from "./components";
import { useNotificationDetailNavigation } from "@/shared/hooks/useNotificationDetailNavigation";

const VatDebtAdjustmentPage: React.FC = () => {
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
    open,
    openDetail,
    rowData,
    setPage,
    setSize,
    setOpen,
    setOpenDetail,
    setRowData,
    pageAction,
  } = usePageState<VatDebtAdjustment>({
    sortBy: "occurredAt",
    sortOrder: SortOrder.DESC,
    filterUses,
  });
  const store = useVatDebtAdjustmentStore(
    { keyword, page, size, sortBy, sortOrder, reload, ...filter, ...ranger },
    pageAction.handleClose,
  );

  const { handleOpenAdd, handleEdit, handleDetail, handleDelete } =
    useVatDebtAdjustmentHandlers({
      update: store.update,
      remove: store.remove,
      getById: store.getById,
      setOpen,
      setOpenDetail,
      setRowData,
    });
  useNotificationDetailNavigation<VatDebtAdjustment>(handleDetail);

  return (
    <div className="flex h-full w-full gap-3">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <SearchInput value={keyword} onSearch={pageAction.handleSearch} maxWidth={300} />
          <div className="flex shrink-0 items-center gap-2">
            <ButtonFilter
              filterActive={isFilterActive}
              sortItems={sortItems}
              sortValue={{ sortBy, sortOrder }}
              onSortChange={pageAction.handleSortChange}
              rangerItems={rangerItems}
              rangerValue={ranger}
              onRangerChange={pageAction.handleRangerChange}
              filterUses={filterUses}
              onClearFilter={pageAction.resetFilter}
            />
            <CustomizeColumnButton tableKey="vat-adjustment-table" />
            <AddButton title="Thêm phiếu" onOpenAdd={store.create ? handleOpenAdd : undefined} />
          </div>
        </div>
        <Panel className="min-w-0 flex-1 p-1">
          <VatDebtAdjustmentTable
            dataSource={store.data}
            loading={store.loading}
            pagination={store.pagination}
            setPage={setPage}
            setSize={setSize}
            onViewDetail={handleDetail}
          />
        </Panel>
      </div>
      <VatDebtAdjustmentAddUpdateModal
        open={open}
        editData={rowData}
        errors={store.errors}
        loading={store.creating || store.updating}
        onAdd={store.create}
        onEdit={store.update}
        onClose={() => pageAction.handleClose(false)}
      />
      <VatDebtAdjustmentDetailModal
        onDelete={handleDelete}
        open={openDetail}
        data={rowData}
        onClose={pageAction.handleClose}
        onOpenUpdate={handleEdit}
      />
    </div>
  );
};

export default VatDebtAdjustmentPage;
