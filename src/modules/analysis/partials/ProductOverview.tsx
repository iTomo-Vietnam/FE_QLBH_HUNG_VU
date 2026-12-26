import { useState } from "react";
import { Segmented, Table, Tabs } from "antd";
import { SortOrder } from "@/shared/constants";
import { formatMoney, formatQuantity, formatShortMoney } from "@/shared/utils";
import { AnalysisFilterProps, AnalysisViewHeader, AnalysisPanel, MetricCard } from "../components";
import { AnalysisQuery, AnalysisTopRow, ProductReportMetric } from "../analysis.model";
import {
  useAnalysisProductOverviewMetricsStore,
  useAnalysisProductOverviewTopGroupsStore,
  useAnalysisProductOverviewTopProductsStore,
} from "../analysis.store";

const ProductOverviewView: React.FC<
  AnalysisFilterProps & {
    metrics?: ProductReportMetric;
    groups: AnalysisTopRow[];
    products: AnalysisTopRow[];
    loading: boolean;
    groupSort: any;
    productSort: any;
  }
> = ({ metrics, groups, products, loading, groupSort, productSort, ...filters }) => {
  const metricsData = metrics || {
    soldProductCount: 0,
    totalSoldQuantity: 0,
    averageNetRevenuePerProduct: 0,
    averageGrossProfitPerProduct: 0,
  };
  const columns = [
    { title: "Tên", dataIndex: "name", key: "name" },
    {
      title: "Số lượng bán",
      dataIndex: "quantity",
      key: "quantity",
      align: "right" as const,
      render: (value: number) => formatQuantity(value),
    },
    {
      title: "Số lượng trả",
      dataIndex: "returnQuantity",
      key: "returnQuantity",
      align: "right" as const,
      render: (value: number) => formatQuantity(value),
    },
    {
      title: "Doanh thu thuần",
      dataIndex: "netRevenue",
      key: "netRevenue",
      align: "right" as const,
      render: (value: number) => formatMoney(value),
    },
    {
      title: "Lợi nhuận gộp",
      dataIndex: "grossProfit",
      key: "grossProfit",
      align: "right" as const,
      render: (value: number) => formatMoney(value),
    },
  ];
  return (
    <div className="space-y-4">
      <AnalysisViewHeader title="Tổng quan hàng hóa" {...filters} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Số mặt hàng đã bán"
          value={formatQuantity(metricsData.soldProductCount)}
        />
        <MetricCard
          label="Số lượng thực bán"
          value={formatQuantity(metricsData.totalSoldQuantity)}
        />
        <MetricCard
          label="Doanh thu thuần TB/SP"
          value={formatShortMoney(metricsData.averageNetRevenuePerProduct)}
        />
        <MetricCard
          label="Lợi nhuận gộp TB/SP"
          value={formatShortMoney(metricsData.averageGrossProfitPerProduct)}
        />
      </div>
      {(
        [
          ["Top 10 nhóm hàng", groups],
          ["Top 10 hàng hóa", products],
        ] as const
      ).map(([title, data], index) => {
        const state = index === 0 ? groupSort : productSort;
        return (
          <AnalysisPanel key={title} title={title}>
            <Tabs
              className="mb-2 custom-tabs"
              activeKey={state.order}
              onChange={(value) => state.setOrder(value as SortOrder)}
              items={[
                { key: SortOrder.DESC, label: "Bán chạy" },
                { key: SortOrder.ASC, label: "Bán chậm" },
              ]}
            />
            <Segmented
              className="mb-2"
              value={state.by}
              onChange={(value) => state.setBy(String(value))}
              options={[
                { value: "quantity", label: "Theo số lượng bán" },
                { value: "netRevenue", label: "Theo doanh thu thuần" },
                { value: "grossProfit", label: "Theo lợi nhuận gộp" },
              ]}
            />
            <Table
              rowKey="id"
              size="small"
              pagination={false}
              loading={loading}
              dataSource={data.slice(0, 10)}
              columns={columns}
            />
          </AnalysisPanel>
        );
      })}
    </div>
  );
};

export const ProductOverview: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = ({
  query,
  ...filters
}) => {
  const [groupBy, setGroupBy] = useState("netRevenue");
  const [groupOrder, setGroupOrder] = useState<SortOrder>(SortOrder.DESC);
  const [productBy, setProductBy] = useState("netRevenue");
  const [productOrder, setProductOrder] = useState<SortOrder>(SortOrder.DESC);
  const metrics = useAnalysisProductOverviewMetricsStore(query);
  const groups = useAnalysisProductOverviewTopGroupsStore({
    ...query,
    page: 1,
    size: 10,
    sortBy: groupBy as any,
    sortOrder: groupOrder,
  });
  const products = useAnalysisProductOverviewTopProductsStore({
    ...query,
    page: 1,
    size: 10,
    sortBy: productBy as any,
    sortOrder: productOrder,
  });
  return (
    <ProductOverviewView
      {...filters}
      metrics={metrics.data?.metrics}
      groups={groups.data?.rows || []}
      products={products.data?.rows || []}
      loading={metrics.loading || groups.loading || products.loading}
      groupSort={{ by: groupBy, order: groupOrder, setBy: setGroupBy, setOrder: setGroupOrder }}
      productSort={{
        by: productBy,
        order: productOrder,
        setBy: setProductBy,
        setOrder: setProductOrder,
      }}
    />
  );
};
