import { AnalysisFilterProps, AnalysisPanel, AnalysisViewHeader, MetricCard } from "../components";
import { AnalysisQuery } from "../analysis.model";
import { useAnalysisProductInventoryMetricsStore, useAnalysisProductInventoryTopGroupsStore, useAnalysisProductInventoryTopProductsStore } from "../analysis.store";
import { formatMoney, formatQuantity, formatShortMoney } from "@/shared/utils";
import { Table } from "antd";

const InventoryView: React.FC<AnalysisFilterProps & { metrics: any; products: any[]; groups: any[]; loading: boolean }> = ({ metrics, products, groups, loading, ...filters }) => {
  const columns = [
    { title: "Tên", dataIndex: "name", key: "name" },
    { title: "Tồn kho", dataIndex: "quantity", key: "quantity", align: "right" as const, render: (value: number) => formatQuantity(value) },
    { title: "Giá trị tồn kho", dataIndex: "value", key: "value", align: "right" as const, render: (value: number) => formatMoney(value) },
  ];
  return <div className="space-y-4">
    <AnalysisViewHeader title="Tồn kho" {...filters} />
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      <MetricCard label="Số mặt hàng còn tồn" value={formatQuantity(metrics?.itemCount || 0)} />
      <MetricCard label="Số lượng tồn thực" value={formatQuantity(metrics?.stockQuantity || 0)} />
      <MetricCard label="Giá trị tồn kho" value={formatShortMoney(metrics?.stockValue || 0)} />
    </div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <AnalysisPanel title="Top 10 nhóm hàng tồn kho"><Table rowKey="id" size="small" pagination={false} loading={loading} dataSource={groups.slice(0, 10)} columns={columns} /></AnalysisPanel>
      <AnalysisPanel title="Top 10 hàng hóa tồn kho"><Table rowKey="id" size="small" pagination={false} loading={loading} dataSource={products.slice(0, 10)} columns={columns} /></AnalysisPanel>
    </div>
  </div>;
};

export const ProductInventory: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = ({ query, ...filters }) => {
  const metrics = useAnalysisProductInventoryMetricsStore(query);
  const products = useAnalysisProductInventoryTopProductsStore({ ...query, page: 1, size: 10, sortBy: "value", sortOrder: "DESC" });
  const groups = useAnalysisProductInventoryTopGroupsStore({ ...query, page: 1, size: 10, sortBy: "value", sortOrder: "DESC" });
  return <InventoryView {...filters} metrics={metrics.data?.metrics} products={products.data?.rows || []} groups={groups.data?.rows || []} loading={metrics.loading || products.loading || groups.loading} />;
};
