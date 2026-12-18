import { usePageState } from "@/shared/hooks/usePageState";
import { InventoryReport, InventoryTransactionRefType } from "./inventory.model";
import { useInventoryReportStore } from "./inventory.store";
import { useInventoryReportHandlers } from "./inventory.handlers";
import { CustomizeColumnButton, SearchInput } from "@/shared/components";
import { DateRangeFilter } from "@/shared/components";
import { Panel } from "@/shared/components";
import { DetailInventoryReportModal, ReportTable } from "./components";
import { checkSelection } from "@/shared/utils/common.util";
import { ButtonFilter } from "@/shared/components/filters";
import { filterUses, rangerItems, sortItems } from "./filterItem";
import { useState } from "react";
import { SortOrder } from "@/shared/constants/enum";
import { useGlobalData } from "@/shared/hooks/useGlobalData";
import { StoreUncontrolledMultipleSelect } from "@/modules/store/components";

export const InventoryPage: React.FC = () => {
  const { getAvailableStores } = useGlobalData();
  const availableStores = getAvailableStores("inventoryReport");
  const [storeIds, setStoreIds] = useState<string[]>([]);
  const {
    isFilterActive,
    keyword,
    page: pageReport,
    size: sizeReport,
    startAt,
    endAt,
    filter,
    reload,
    sortBy,
    sortOrder,
    ranger,
    setPage: setPageReport,
    setSize: setSizeReport,

    openDetail,
    setOpenDetail,
    rowData,
    setRowData,

    pageAction,
  } = usePageState<InventoryReport>({
    sortBy: "name",
    sortOrder: SortOrder.ASC,
    filterUses,
    size: 20,
  });
  const [refType, setRefType] = useState<InventoryTransactionRefType | undefined>();

  // TODO For Detail
  const {
    page: pageDetail,
    size: sizeDetail,
    setPage: setPageDetail,
    setSize: setSizeDetail,
  } = usePageState<InventoryReport>();

  const {
    reports,
    loading,
    pagination,
    summary,
    transactions,
    transactionSummary,
    transactionPagination,
  } = useInventoryReportStore({
    keyword,
    page: rowData ? pageDetail : pageReport,
    size: rowData ? sizeDetail : sizeReport,
    reload,
    startAt,
    endAt,
    sortBy,
    sortOrder,
    isLockedReport: !!rowData,
    isLockedTransaction: !rowData,
    productId: rowData?.id,
    refType,
    ...(storeIds.length ? { storeIds } : {}),
    ...filter,
    ...ranger,
  });

  const { handleOpenDetail } = useInventoryReportHandlers({ setOpenDetail, setRowData });

  return (
    <div className="flex gap-3 w-full h-full">
      <div className="flex flex-col h-full min-w-0 flex-1 gap-3">
        <div className="flex justify-between items-start gap-3">
          <StoreUncontrolledMultipleSelect
            value={storeIds}
            options={availableStores}
            onChange={(ids) => {
              setStoreIds(ids);
              setPageReport(1);
            }}
            placeholder="Tất cả chi nhánh"
            className="!w-80"
            maxTagCount="responsive"
          />
          <div className="flex items-center gap-3">
            <SearchInput value={keyword} onSearch={pageAction.handleSearch} maxWidth={480} />
            <DateRangeFilter
              startDate={startAt}
              endDate={endAt}
              onRangeChange={pageAction.handleDateRangerChange}
            />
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
            <CustomizeColumnButton tableKey="inventory-report-table" />
          </div>
        </div>
        <Panel>
          <ReportTable
            dataSource={reports}
            loading={loading}
            pagination={pagination}
            summaryData={summary}
            setPage={setPageReport}
            setSize={setSizeReport}
            onRow={(record: any) => {
              return {
                onClick: () => {
                  if (record.isSummary || checkSelection()) return;
                  handleOpenDetail(record);
                },
                className: rowData?.id === record.id ? "selected-row" : "",
              };
            }}
          />
        </Panel>

        <DetailInventoryReportModal
          open={openDetail}
          product={rowData}
          summaryData={transactionSummary}
          dataSource={transactions}
          pagination={transactionPagination}
          setPage={setPageDetail}
          setSize={setSizeDetail}
          startAt={startAt}
          endAt={endAt}
          refType={refType}
          setRefType={setRefType}
          onDateRangerChange={pageAction.handleDateRangerChange}
          onClose={() => {
            pageAction.handleClose();
            setRefType(undefined);
            setPageDetail(1);
            setSizeDetail(50);
          }}
        />
      </div>
    </div>
  );
};
