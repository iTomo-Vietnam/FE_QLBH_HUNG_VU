import { useState } from "react";
import {
  ButtonFilter,
  ColumnsConfigType,
  CustomizeColumnButton,
  DateRangeFilter,
  Panel,
  SearchInput,
  TableColumnConfig,
} from "@/shared/components";
import { useGlobalData, usePageState } from "@/shared/hooks";
import { apiEndpoint } from "@/shared/constants/apiEndpoint";
import { formatMoney } from "@/shared/utils/number.util";
import { ReportExcelButton } from "@/modules/reports/ReportExcelButton";
import { FundBalanceReport } from "./fundBalanceReport.model";
import { DetailFundBalanceReportModal } from "./components/DetailModal";
import { useFundBalanceReportStore } from "./fundBalanceReport.store";

const TABLE_KEY = "fundBalanceReport-table";
const MOVEMENT_TABLE_KEY = "fundBalanceReport-movement-table";
const amountColumns = [
  {
    title: "Tăng",
    dataIndex: "inAmount",
    key: "inAmount",
    width: 140,
    align: "right" as const,
    render: (value: number) => formatMoney(value),
  },
  {
    title: "Giảm",
    dataIndex: "outAmount",
    key: "outAmount",
    width: 140,
    align: "right" as const,
    render: (value: number) => formatMoney(value),
  },
];
const reportColumns: ColumnsConfigType<FundBalanceReport> = [
  {
    title: "Mã quỹ",
    dataIndex: "code",
    key: "code",
    width: 120,
    fixed: "left",
    className: "font-mono",
  },
  { title: "Tên quỹ", dataIndex: "name", key: "name", width: 220 },
  {
    title: "Đầu kỳ",
    dataIndex: "openingAmount",
    key: "openingAmount",
    width: 140,
    align: "right",
    render: (value: number) => formatMoney(value),
  },
  ...amountColumns,
  {
    title: "Cuối kỳ",
    dataIndex: "closingAmount",
    key: "closingAmount",
    width: 140,
    align: "right",
    render: (value: number) => formatMoney(value),
  },
];

const FundBalanceReportPage: React.FC = () => {
  const { getAvailableStores } = useGlobalData();
  const state = usePageState<FundBalanceReport>();
  const [storeIds, setStoreIds] = useState<string[]>([]);
  const [selectedFund, setSelectedFund] = useState<FundBalanceReport>();
  const [detailPage, setDetailPage] = useState(1);
  const [detailSize, setDetailSize] = useState(20);
  const baseUrl = apiEndpoint.fundBalanceReport.base;
  const params = {
    keyword: state.keyword,
    startAt: state.startAt,
    endAt: state.endAt,
    storeIds: storeIds.length ? storeIds : undefined,
  };
  const report = useFundBalanceReportStore({
    ...params,
    page: state.page,
    size: state.size,
    isLockedTransaction: true,
  });
  const movementParams = { ...params, fundId: selectedFund?.id };
  const detail = useFundBalanceReportStore({
    ...movementParams,
    page: detailPage,
    size: detailSize,
    isLockedReport: true,
    isLockedTransaction: !selectedFund,
  });

  return (
    <div className="flex h-full min-w-0 flex-col gap-3">
      <div className="flex items-center gap-2">
        <SearchInput
          value={state.keyword}
          onSearch={state.pageAction.handleSearch}
          maxWidth={340}
        />
        <DateRangeFilter
          startDate={state.startAt}
          endDate={state.endAt}
          onRangeChange={state.pageAction.handleDateRangerChange}
        />
        <ButtonFilter
          filterActive={storeIds.length > 0}
          storeIds={storeIds}
          availableStores={getAvailableStores("fundReport")}
          onStoreIdsChange={(ids) => {
            setStoreIds(ids);
            state.setPage(1);
          }}
          onClearFilter={() => {
            setStoreIds([]);
            state.setPage(1);
          }}
        />
        <CustomizeColumnButton tableKey={TABLE_KEY} />
        <ReportExcelButton url={`${baseUrl}/report`} params={params} title="Biến động số dư quỹ" />
      </div>
      <Panel>
        <TableColumnConfig
          columns={reportColumns}
          dataSource={
            report.summary
              ? [
                  { id: "summary", code: "Tổng", isSummary: true, ...report.summary },
                  ...report.reports,
                ]
              : report.reports
          }
          hasSummary={Boolean(report.summary)}
          loading={report.loading}
          pagination={report.pagination}
          setPage={state.setPage}
          setSize={state.setSize}
          itemName="quỹ"
          tableKey={TABLE_KEY}
          showCreator={false}
          onViewDetail={(row: FundBalanceReport) => {
            setDetailPage(1);
            setSelectedFund(row);
          }}
        />
      </Panel>
      <DetailFundBalanceReportModal
        fund={selectedFund}
        dataSource={detail.transactions}
        summary={selectedFund}
        pagination={detail.transactionPagination}
        loading={detail.loading}
        setPage={setDetailPage}
        setSize={(size) => { setDetailSize(size); setDetailPage(1); }}
        onClose={() => setSelectedFund(undefined)}
        actions={selectedFund && <>
          <ReportExcelButton url={`${baseUrl}/transaction`} params={movementParams} title={`Chi tiết biến động số dư - ${selectedFund.name}`} detail />
          <CustomizeColumnButton tableKey={MOVEMENT_TABLE_KEY} />
        </>}
      />
    </div>
  );
};

export default FundBalanceReportPage;
